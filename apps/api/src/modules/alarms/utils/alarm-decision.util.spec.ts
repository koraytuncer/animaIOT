import { decideAlarmAction, isBreached, isCleared } from './alarm-decision.util';

describe('isBreached / isCleared', () => {
  it('above: esik asilinca ihlal, histerezis payi kadar altina inince temiz', () => {
    expect(isBreached(39.8, 39.7, 'above')).toBe(true);
    expect(isBreached(39.7, 39.7, 'above')).toBe(false);
    expect(isCleared(39.6, 39.7, 'above', 0.2)).toBe(false); // bant icinde
    expect(isCleared(39.5, 39.7, 'above', 0.2)).toBe(true);
  });

  it('below: esigin altina inince ihlal, pay kadar ustune cikinca temiz', () => {
    expect(isBreached(14, 15, 'below')).toBe(true);
    expect(isBreached(15, 15, 'below')).toBe(false);
    expect(isCleared(16, 15, 'below', 2)).toBe(false);
    expect(isCleared(17, 15, 'below', 2)).toBe(true);
  });

  it('flag: uyari kapaliysa (threshold 0) hic ihlal olmaz', () => {
    expect(isBreached(1, 1, 'flag')).toBe(true);
    expect(isBreached(0, 1, 'flag')).toBe(false);
    expect(isBreached(1, 0, 'flag')).toBe(false);
    expect(isCleared(0, 1, 'flag', 0)).toBe(true);
    // Uyari sonradan kapatildiysa acik alarm kapanir
    expect(isCleared(1, 0, 'flag', 0)).toBe(true);
  });
});

describe('decideAlarmAction', () => {
  const temp = {
    threshold: 39.7,
    direction: 'above' as const,
    margin: 0.2,
    requiredConsecutive: 1,
  };

  it('aktif alarm yokken esik asilirsa acar', () => {
    expect(
      decideAlarmAction({ ...temp, value: 40.1, hasActiveAlarm: false, consecutiveBreaches: 1 }),
    ).toBe('open');
  });

  it('esik asilmadiysa hicbir sey yapmaz', () => {
    expect(
      decideAlarmAction({ ...temp, value: 39.0, hasActiveAlarm: false, consecutiveBreaches: 0 }),
    ).toBe('none');
  });

  it('aktif alarm varken yeniden acmaz', () => {
    expect(
      decideAlarmAction({ ...temp, value: 40.5, hasActiveAlarm: true, consecutiveBreaches: 4 }),
    ).toBe('none');
  });

  it('esik cevresinde salinan deger alarmi kapatmaz (histerezis)', () => {
    // 39.6: esigin altinda ama pay (0.2) kadar inmedi
    expect(
      decideAlarmAction({ ...temp, value: 39.6, hasActiveAlarm: true, consecutiveBreaches: 0 }),
    ).toBe('none');
  });

  it('deger guvenli bolgeye donunce alarmi cozer', () => {
    expect(
      decideAlarmAction({ ...temp, value: 39.2, hasActiveAlarm: true, consecutiveBreaches: 0 }),
    ).toBe('resolve');
  });

  it('art arda ihlal sarti saglanmadan acmaz (debounce)', () => {
    const debounced = { ...temp, requiredConsecutive: 3, value: 40.2, hasActiveAlarm: false };
    expect(decideAlarmAction({ ...debounced, consecutiveBreaches: 1 })).toBe('none');
    expect(decideAlarmAction({ ...debounced, consecutiveBreaches: 2 })).toBe('none');
    expect(decideAlarmAction({ ...debounced, consecutiveBreaches: 3 })).toBe('open');
  });
});
