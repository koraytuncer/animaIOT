import { Types } from 'mongoose';
import {
  isAlreadyOnVersion,
  selectRolloutCohort,
  shouldHaltRollout,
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
