import { Types } from 'mongoose';
import {
  isAlreadyOnVersion,
  planRollback,
  resolveRollbackFirmware,
  selectRolloutCohort,
  sharesHardware,
  shouldHaltRollout,
  shouldRollBackDevice,
  wasUpdateAttempted,
  type RollbackFirmwareCandidate,
} from './firmware-rollout.helper';

function makeDevices(count: number) {
  return Array.from({ length: count }, () => ({ _id: new Types.ObjectId() }));
}

describe('selectRolloutCohort', () => {
  const seed = new Types.ObjectId().toString();

  it('yuzde verilmezse veya 100 ise tum cihazlari doner', () => {
    const devices = makeDevices(25);
    expect(selectRolloutCohort(devices, seed, undefined)).toHaveLength(25);
    expect(selectRolloutCohort(devices, seed, 100)).toHaveLength(25);
  });

  it('yuzdeye gore ceil(n * p / 100) cihaz secer', () => {
    const devices = makeDevices(200);
    expect(selectRolloutCohort(devices, seed, 10)).toHaveLength(20);
    expect(selectRolloutCohort(devices, seed, 33)).toHaveLength(66);
    expect(selectRolloutCohort(makeDevices(7), seed, 50)).toHaveLength(4);
  });

  it('uygun cihaz varsa en az bir cihaz secer', () => {
    expect(selectRolloutCohort(makeDevices(3), seed, 1)).toHaveLength(1);
  });

  it('bos liste veya 0 yuzde icin bos doner', () => {
    expect(selectRolloutCohort([], seed, 10)).toEqual([]);
    expect(selectRolloutCohort(makeDevices(5), seed, 0)).toEqual([]);
  });

  it('deterministiktir — girdi sirasi sonucu degistirmez', () => {
    const devices = makeDevices(100);
    const first = selectRolloutCohort(devices, seed, 20).map((d) => d._id.toString());
    const second = selectRolloutCohort([...devices].reverse(), seed, 20).map((d) =>
      d._id.toString(),
    );
    expect(second.sort()).toEqual(first.sort());
  });

  it('ayni seed icin kucuk yuzde kohortu buyuk yuzde kohortunun alt kumesidir', () => {
    const devices = makeDevices(150);
    const ten = selectRolloutCohort(devices, seed, 10).map((d) => d._id.toString());
    const fifty = new Set(
      selectRolloutCohort(devices, seed, 50).map((d) => d._id.toString()),
    );
    expect(ten.every((id) => fifty.has(id))).toBe(true);
  });

  it('farkli seed (firmware) farkli kohort uretir', () => {
    const devices = makeDevices(200);
    const a = selectRolloutCohort(devices, 'firmware-a', 10).map((d) => d._id.toString());
    const b = selectRolloutCohort(devices, 'firmware-b', 10).map((d) => d._id.toString());
    expect(a).not.toEqual(b);
  });
});

describe('shouldHaltRollout', () => {
  const base = { thresholdPercent: 30, minFailures: 3 };

  it('asgari hata sayisina ulasilmadan durdurmaz', () => {
    expect(shouldHaltRollout({ ...base, successCount: 0, failedCount: 2 })).toBe(false);
  });

  it('hata orani esigi asinca durdurur', () => {
    expect(shouldHaltRollout({ ...base, successCount: 7, failedCount: 3 })).toBe(true);
    expect(shouldHaltRollout({ ...base, successCount: 0, failedCount: 3 })).toBe(true);
  });

  it('hata orani esigin altindaysa durdurmaz', () => {
    expect(shouldHaltRollout({ ...base, successCount: 97, failedCount: 3 })).toBe(false);
  });

  it('esik 0 ise otomatik durdurma kapalidir', () => {
    expect(
      shouldHaltRollout({ thresholdPercent: 0, minFailures: 1, successCount: 0, failedCount: 50 }),
    ).toBe(false);
  });
});

describe('isAlreadyOnVersion', () => {
  it('cihaz hedef surumdeyse true doner', () => {
    expect(isAlreadyOnVersion({ currentFirmwareVersion: '1.2.0' }, '1.2.0')).toBe(true);
    expect(isAlreadyOnVersion({ currentFirmwareVersion: '1.1.0' }, '1.2.0')).toBe(false);
    expect(isAlreadyOnVersion({}, '1.2.0')).toBe(false);
  });
});

function makeFirmware(
  version: string,
  extra: Partial<RollbackFirmwareCandidate> = {},
): RollbackFirmwareCandidate {
  return { _id: new Types.ObjectId(), version, hardwareType: 'ESP32', ...extra };
}

describe('wasUpdateAttempted', () => {
  it('basarili ve indirmesi baslamis kayitlari aday sayar', () => {
    expect(wasUpdateAttempted({ status: 'success' })).toBe(true);
    expect(wasUpdateAttempted({ status: 'in_progress' })).toBe(true);
    expect(wasUpdateAttempted({ status: 'failed', downloadCount: 2 })).toBe(true);
    expect(wasUpdateAttempted({ status: 'pending', downloadCount: 1 })).toBe(true);
  });

  it('hic indirilmemis veya iptal edilmis kayitlari aday saymaz', () => {
    expect(wasUpdateAttempted({ status: 'pending', downloadCount: 0 })).toBe(false);
    expect(wasUpdateAttempted({ status: 'failed' })).toBe(false);
    expect(wasUpdateAttempted({ status: 'cancelled', downloadCount: 3 })).toBe(false);
  });
});

describe('shouldRollBackDevice', () => {
  const base = { rolloutVersion: '1.2.0', targetVersion: '1.1.0', previousVersion: '1.1.0' };

  it('rollout surumunu calistiran cihazi geri dondurur', () => {
    expect(
      shouldRollBackDevice({ ...base, recordStatus: 'success', currentVersion: '1.2.0' }),
    ).toBe(true);
    expect(
      shouldRollBackDevice({ ...base, recordStatus: 'failed', currentVersion: '1.2.0' }),
    ).toBe(true);
  });

  it('cihaz zaten hedef surumdeyse kayit acmaz', () => {
    expect(
      shouldRollBackDevice({ ...base, recordStatus: 'failed', currentVersion: '1.1.0' }),
    ).toBe(false);
  });

  it('hedef surum rollout surumuyle ayniysa kayit acmaz', () => {
    expect(
      shouldRollBackDevice({
        ...base,
        targetVersion: '1.2.0',
        recordStatus: 'success',
        currentVersion: '1.2.0',
      }),
    ).toBe(false);
  });

  it('basarisiz cihaz rollout oncesi surumde kaldiysa (acik hedef farkli olsa da) dokunmaz', () => {
    expect(
      shouldRollBackDevice({
        ...base,
        targetVersion: '1.0.0',
        recordStatus: 'failed',
        currentVersion: '1.1.0',
      }),
    ).toBe(false);
  });

  it('basarili cihaz sonradan baska surume gectiyse dokunmaz', () => {
    expect(
      shouldRollBackDevice({ ...base, recordStatus: 'success', currentVersion: '1.3.0' }),
    ).toBe(false);
  });

  it('surumu bilinmeyen cihazi geri dondurur', () => {
    expect(shouldRollBackDevice({ ...base, recordStatus: 'success' })).toBe(true);
    expect(shouldRollBackDevice({ ...base, recordStatus: 'in_progress' })).toBe(true);
  });
});

describe('resolveRollbackFirmware', () => {
  const previous = makeFirmware('1.1.0');
  const explicit = makeFirmware('1.0.5');
  const otherHw = makeFirmware('1.0.5', { hardwareType: 'NRF52' });

  const maps = {
    firmwaresById: new Map([[previous._id.toString(), previous]]),
    firmwaresByVersion: new Map([['1.1.0', [previous]]]),
  };

  it('acik geri donus surumunu tercih eder', () => {
    expect(
      resolveRollbackFirmware({
        ...maps,
        explicit,
        device: { hardwareType: 'ESP32' },
        record: { fromFirmwareId: previous._id, fromVersion: '1.1.0' },
      }),
    ).toBe(explicit);
  });

  it('acik surum cihaz donanimina uymuyorsa onceki surume duser', () => {
    expect(
      resolveRollbackFirmware({
        ...maps,
        explicit: otherHw,
        device: { hardwareType: 'ESP32' },
        record: { fromFirmwareId: previous._id, fromVersion: '1.1.0' },
      }),
    ).toBe(previous);
  });

  it('fromFirmwareId yoksa fromVersion ile katalogdan bulur', () => {
    expect(
      resolveRollbackFirmware({
        ...maps,
        device: { hardwareType: 'ESP32' },
        record: { fromVersion: '1.1.0' },
      }),
    ).toBe(previous);
  });

  it('bootloader uyumsuzsa veya aday yoksa undefined doner', () => {
    const strict = makeFirmware('1.1.0', { minimumBootloader: '2.0.0' });
    expect(
      resolveRollbackFirmware({
        firmwaresById: new Map(),
        firmwaresByVersion: new Map([['1.1.0', [strict]]]),
        device: { hardwareType: 'ESP32', bootloaderVersion: '1.0.0' },
        record: { fromVersion: '1.1.0' },
      }),
    ).toBeUndefined();
    expect(
      resolveRollbackFirmware({
        firmwaresById: new Map(),
        firmwaresByVersion: new Map(),
        device: {},
        record: { fromVersion: 'unknown' },
      }),
    ).toBeUndefined();
  });
});

describe('planRollback', () => {
  const previous = makeFirmware('1.1.0');
  const firmwaresById = new Map([[previous._id.toString(), previous]]);
  const firmwaresByVersion = new Map([['1.1.0', [previous]]]);

  function record(status: 'success' | 'failed' | 'in_progress', fromVersion = '1.1.0') {
    return {
      deviceId: new Types.ObjectId(),
      status,
      fromVersion,
      fromFirmwareId: previous._id,
    };
  }

  it('yeni surumdeki cihazlari onceki surume planlar, guvenli olanlari atlar', () => {
    const updated = record('success');
    const failedStillOld = record('failed');
    const flashing = record('in_progress');

    const plan = planRollback({
      records: [updated, failedStillOld, flashing],
      devices: new Map([
        [updated.deviceId.toString(), { currentFirmwareVersion: '1.2.0', hardwareType: 'ESP32' }],
        [
          failedStillOld.deviceId.toString(),
          { currentFirmwareVersion: '1.1.0', hardwareType: 'ESP32' },
        ],
        [flashing.deviceId.toString(), { hardwareType: 'ESP32' }],
      ]),
      busyDeviceIds: new Set(),
      firmwaresById,
      firmwaresByVersion,
      rolloutVersion: '1.2.0',
    });

    expect(plan.entries.map((e) => e.record)).toEqual([updated, flashing]);
    expect(plan.entries.every((e) => e.firmware === previous)).toBe(true);
    expect(plan.skipped).toBe(0);
  });

  it('baska aktif guncellemesi olan veya uyumlu surumu olmayan cihazi atlanan sayar', () => {
    const busy = record('success');
    const noTarget = record('success', 'unknown');
    noTarget.fromFirmwareId = new Types.ObjectId();

    const plan = planRollback({
      records: [busy, noTarget],
      devices: new Map([
        [busy.deviceId.toString(), { currentFirmwareVersion: '1.2.0' }],
        [noTarget.deviceId.toString(), { currentFirmwareVersion: '1.2.0' }],
      ]),
      busyDeviceIds: new Set([busy.deviceId.toString()]),
      firmwaresById,
      firmwaresByVersion,
      rolloutVersion: '1.2.0',
    });

    expect(plan.entries).toHaveLength(0);
    expect(plan.skipped).toBe(2);
  });

  it('silinmis cihazi ve ayni cihazin tekrar eden kaydini yok sayar', () => {
    const first = record('success');
    const duplicate = { ...record('failed'), deviceId: first.deviceId };
    const deleted = record('success');

    const plan = planRollback({
      records: [first, duplicate, deleted],
      devices: new Map([[first.deviceId.toString(), { currentFirmwareVersion: '1.2.0' }]]),
      busyDeviceIds: new Set(),
      firmwaresById,
      firmwaresByVersion,
      rolloutVersion: '1.2.0',
    });

    expect(plan.entries.map((e) => e.record)).toEqual([first]);
    expect(plan.skipped).toBe(0);
  });
});

describe('sharesHardware', () => {
  it('ortak donanim varsa true doner', () => {
    expect(
      sharesHardware(
        { hardwareType: 'ESP32', supportedHardware: ['ESP32', 'ESP32-S3'] },
        { hardwareType: 'ESP32-S3' },
      ),
    ).toBe(true);
    expect(sharesHardware({ hardwareType: 'ESP32' }, { hardwareType: 'NRF52' })).toBe(false);
  });
});
