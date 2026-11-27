import { describe, expect, it } from 'vitest';
import { assignmentSchema, deviceClaimSchema } from './deviceSchema';

describe('deviceClaimSchema', () => {
  it('geçerli cihaz kodu + 6–8 haneli aktivasyon kodunu kabul eder, kodu kırpar', () => {
    const result = deviceClaimSchema.safeParse({ deviceCode: '  DEV-001 ', pairingCode: 'AB12CD' });

    expect(result.success).toBe(true);
    expect(result.data?.deviceCode).toBe('DEV-001');
  });

  it('boş cihaz kodunu çevrilmiş mesajla reddeder', () => {
    const result = deviceClaimSchema.safeParse({ deviceCode: '   ', pairingCode: 'AB12CD' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ['deviceCode'],
      message: 'Cihaz kodunu girin',
    });
  });

  it.each(['ABC12', 'ABCDEFGH9'])('aralık dışı aktivasyon kodunu (%s) reddeder', (pairingCode) => {
    const result = deviceClaimSchema.safeParse({ deviceCode: 'DEV-001', pairingCode });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path.join('.'))).toEqual(['pairingCode']);
  });
});

describe('assignmentSchema', () => {
  it('hayvan seçimi zorunludur', () => {
    expect(assignmentSchema.safeParse({ animalId: '' }).success).toBe(false);
    expect(assignmentSchema.safeParse({ animalId: 'a1' }).success).toBe(true);
  });
});
