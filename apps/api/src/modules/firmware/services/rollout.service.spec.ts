import { Logger } from '@nestjs/common';
import { Types } from 'mongoose';
import { RolloutService } from './rollout.service';

/**
 * Otomatik durdurma / iptal sirasinda geri donus (rollback) akisini gercek Mongo olmadan
 * dogrular: aday secimi, atomik ustlenme (idempotency) ve acilan geri donus kayitlari.
 */

type Chain = Record<'select' | 'sort' | 'session' | 'limit' | 'populate', jest.Mock> & {
  lean: jest.Mock;
  then: (resolve: (value: unknown) => unknown, reject?: (err: unknown) => unknown) => unknown;
};

/** Mongoose sorgu zinciri taklidi: hem `await query` hem `.lean()` sonucu dondurur. */
function query(result: unknown): Chain {
  const chain = {} as Chain;
  for (const method of ['select', 'sort', 'session', 'limit', 'populate'] as const) {
    chain[method] = jest.fn(() => chain);
  }
  chain.lean = jest.fn(() => Promise.resolve(result));
  chain.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
  return chain;
}

const id = () => new Types.ObjectId();

/** `findOneAndUpdate(filter, update, options)` cagrisinin argumanlari. */
function updateCall(mock: jest.Mock, index: number) {
  return mock.mock.calls[index] as [Record<string, unknown>, { $set: Record<string, unknown> }];
}

/** `insertMany(docs, options)` ile acilan kayitlar. */
function insertedRecords(mock: jest.Mock) {
  return (mock.mock.calls[0] as [Record<string, unknown>[]])[0];
}

describe('RolloutService geri donus', () => {
  beforeAll(() => {
    // Durdurma/iptal loglari test ciktisini kirletmesin
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterAll(() => jest.restoreAllMocks());

  const explicitFirmware = { _id: id(), version: '1.1.0', hardwareType: 'ESP32' };
  const previousFirmware = { _id: id(), version: '1.0.0', hardwareType: 'ESP32' };

  function makeRollout(extra: Record<string, unknown> = {}) {
    return {
      _id: id(),
      firmwareVersion: '1.2.0',
      status: 'in_progress',
      successCount: 0,
      failedCount: 3,
      failureThresholdPercent: 30,
      ...extra,
    };
  }

  function setup(options: {
    candidates?: unknown[];
    devices?: unknown[];
    busy?: unknown[];
    previous?: unknown[];
  } = {}) {
    const rolloutModel = {
      findOneAndUpdate: jest.fn(),
      updateOne: jest.fn().mockResolvedValue({}),
    };
    const recordModel = {
      find: jest.fn((filter: Record<string, unknown>) =>
        query('rolloutId' in filter ? (options.candidates ?? []) : (options.busy ?? [])),
      ),
      updateMany: jest.fn().mockResolvedValue({ modifiedCount: 0 }),
      insertMany: jest.fn().mockResolvedValue([]),
      exists: jest.fn().mockResolvedValue(null),
    };
    const deviceModel = { find: jest.fn(() => query(options.devices ?? [])) };
    const firmwareModel = {
      findById: jest.fn(() => query(explicitFirmware)),
      find: jest.fn(() => query(options.previous ?? [])),
    };
    const connection = {
      startSession: jest.fn().mockResolvedValue({
        withTransaction: async (fn: () => Promise<unknown>) => fn(),
        endSession: jest.fn(),
      }),
    };
    const config = { get: jest.fn().mockReturnValue(undefined) };

    const service = new RolloutService(
      firmwareModel as never,
      rolloutModel as never,
      recordModel as never,
      deviceModel as never,
      connection as never,
      config as never,
    );
    return { service, rolloutModel, recordModel, deviceModel, firmwareModel };
  }

  it('esik asilinca rollout durur ve yeni surumu alan cihazlar geri donus kuyruguna alinir', async () => {
    const updated = { _id: id(), deviceCode: 'D1', currentFirmwareVersion: '1.2.0', hardwareType: 'ESP32' };
    const failed = { _id: id(), deviceCode: 'D2', currentFirmwareVersion: '1.2.0', hardwareType: 'ESP32' };
    const busy = { _id: id(), deviceCode: 'D3', currentFirmwareVersion: '1.2.0', hardwareType: 'ESP32' };
    const neverDownloaded = id();

    const { service, rolloutModel, recordModel } = setup({
      candidates: [
        { _id: id(), deviceId: updated._id, status: 'success', fromVersion: '1.0.0' },
        { _id: id(), deviceId: failed._id, status: 'failed', downloadCount: 1, fromVersion: '1.0.0' },
        { _id: id(), deviceId: busy._id, status: 'success', fromVersion: '1.0.0' },
        { _id: id(), deviceId: neverDownloaded, status: 'pending', downloadCount: 0, fromVersion: '1.0.0' },
      ],
      devices: [updated, failed, busy],
      busy: [{ deviceId: busy._id }],
    });

    const rollout = makeRollout({ rollbackFirmwareId: explicitFirmware._id });
    rolloutModel.findOneAndUpdate
      .mockResolvedValueOnce(rollout) // recordOutcome $inc
      .mockResolvedValueOnce(rollout) // durdurma ustlenme
      .mockResolvedValueOnce(rollout); // geri donus ustlenme

    await service.recordOutcome(rollout._id, 'failed');

    const [, haltUpdate] = updateCall(rolloutModel.findOneAndUpdate, 1);
    expect(haltUpdate.$set.status).toBe('failed');

    const [claimFilter, claimUpdate] = updateCall(rolloutModel.findOneAndUpdate, 2);
    expect(claimFilter).toEqual({ _id: rollout._id, rolledBackAt: { $exists: false } });
    expect(claimUpdate.$set.rollbackTrigger).toBe('halt');

    // Adaylar aktif kayitlar iptal edilmeden once okunur
    expect(recordModel.find.mock.invocationCallOrder[0]).toBeLessThan(
      recordModel.updateMany.mock.invocationCallOrder[0],
    );

    expect(recordModel.insertMany).toHaveBeenCalledTimes(1);
    const inserted = insertedRecords(recordModel.insertMany);
    expect(inserted).toHaveLength(2);
    expect(inserted.map((r) => r.deviceCode)).toEqual(['D1', 'D2']);
    for (const record of inserted) {
      expect(record).toMatchObject({
        isRollback: true,
        rolloutId: rollout._id,
        firmwareId: explicitFirmware._id,
        toVersion: '1.1.0',
        fromVersion: '1.2.0',
        status: 'pending',
      });
    }

    expect(rolloutModel.updateOne).toHaveBeenCalledWith(
      { _id: rollout._id },
      { $set: { rollbackDeviceCount: 2, rollbackSkippedCount: 1 } },
      expect.anything(),
    );
  });

  it('geri donus daha once acildiysa (ustlenme basarisiz) ikinci kez kayit acmaz', async () => {
    const device = { _id: id(), deviceCode: 'D1', currentFirmwareVersion: '1.2.0' };
    const { service, rolloutModel, recordModel } = setup({
      candidates: [{ _id: id(), deviceId: device._id, status: 'success', fromVersion: '1.0.0' }],
      devices: [device],
    });

    const rollout = makeRollout();
    rolloutModel.findOneAndUpdate
      .mockResolvedValueOnce(rollout)
      .mockResolvedValueOnce(rollout)
      .mockResolvedValueOnce(null);

    await service.recordOutcome(rollout._id, 'failed');

    expect(recordModel.insertMany).not.toHaveBeenCalled();
    expect(rolloutModel.updateOne).not.toHaveBeenCalled();
  });

  it('rollout baska istekte zaten durdurulduysa geri donus calismaz', async () => {
    const { service, rolloutModel, recordModel } = setup();

    const rollout = makeRollout();
    rolloutModel.findOneAndUpdate.mockResolvedValueOnce(rollout).mockResolvedValueOnce(null);

    await service.recordOutcome(rollout._id, 'failed');

    expect(recordModel.find).not.toHaveBeenCalled();
    expect(recordModel.updateMany).not.toHaveBeenCalled();
    expect(recordModel.insertMany).not.toHaveBeenCalled();
    expect(rolloutModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
  });

  it('esik asilmadiysa durdurma ve geri donus yapilmaz', async () => {
    const { service, rolloutModel, recordModel } = setup();
    rolloutModel.findOneAndUpdate.mockResolvedValueOnce(
      makeRollout({ successCount: 97, failedCount: 3 }),
    );
    recordModel.exists.mockResolvedValue({ _id: id() });

    await service.recordOutcome(id(), 'failed');

    expect(rolloutModel.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(recordModel.insertMany).not.toHaveBeenCalled();
  });

  it('rollback istenmeden iptal edilirse geri donus kaydi acilmaz', async () => {
    const { service, rolloutModel, recordModel } = setup();
    const rollout = makeRollout();
    rolloutModel.findOneAndUpdate.mockResolvedValueOnce(rollout);

    const outcome = await service.cancelRollout(rollout._id);

    expect(outcome).toEqual({ rollout });
    expect(recordModel.find).not.toHaveBeenCalled();
    expect(recordModel.updateMany).toHaveBeenCalledTimes(1);
    expect(rolloutModel.findOneAndUpdate).toHaveBeenCalledTimes(1);
  });

  it('"iptal et ve geri al" rollbackFirmwareId yoksa cihazi rollout oncesi surumune dondurur', async () => {
    const device = { _id: id(), deviceCode: 'D1', currentFirmwareVersion: '1.2.0', hardwareType: 'ESP32' };
    const { service, rolloutModel, recordModel, firmwareModel } = setup({
      candidates: [
        {
          _id: id(),
          deviceId: device._id,
          status: 'in_progress',
          fromVersion: '1.0.0',
          fromFirmwareId: previousFirmware._id,
        },
      ],
      devices: [device],
      previous: [previousFirmware],
    });

    const rollout = makeRollout();
    rolloutModel.findOneAndUpdate.mockResolvedValueOnce(rollout).mockResolvedValueOnce(rollout);

    const outcome = await service.cancelRollout(rollout._id, { rollback: true });

    expect(outcome?.rollback).toEqual({ deviceCount: 1, skippedCount: 0 });
    expect(firmwareModel.findById).not.toHaveBeenCalled();
    const [claimFilter, claimUpdate] = updateCall(rolloutModel.findOneAndUpdate, 1);
    expect(claimFilter).toEqual({ _id: rollout._id, rolledBackAt: { $exists: false } });
    expect(claimUpdate.$set.rollbackTrigger).toBe('cancel');

    const inserted = insertedRecords(recordModel.insertMany);
    expect(inserted[0]).toMatchObject({
      isRollback: true,
      firmwareId: previousFirmware._id,
      toVersion: '1.0.0',
    });
  });

  it('iptal edilecek aktif rollout yoksa null doner', async () => {
    const { service, rolloutModel, recordModel } = setup();
    rolloutModel.findOneAndUpdate.mockResolvedValueOnce(null);

    await expect(service.cancelRollout(id(), { rollback: true })).resolves.toBeNull();
    expect(recordModel.updateMany).not.toHaveBeenCalled();
  });
});
