import { describe, expect, it } from 'vitest';
import { RolloutScheduleType, RolloutTargetType, UpdateChannel } from '@repo/types';
import { firmwareRolloutSchema, firmwareUploadSchema } from './firmwareSchema';

const issuePaths = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => i.path.join('.')) ?? [];

describe('firmwareUploadSchema', () => {
  const base = { version: '1.2.0', hardwareType: 'collar-v2', channel: UpdateChannel.Stable };

  it.each(['', 'a'.repeat(64), 'ABCDEF0123456789'.repeat(4)])(
    'SHA-256 boş ya da 64 hex karakter olabilir (%#)',
    (expectedSha256) => {
      expect(firmwareUploadSchema.safeParse({ ...base, expectedSha256 }).success).toBe(true);
    },
  );

  it.each(['abc', 'g'.repeat(64)])('geçersiz SHA-256 değerini reddeder (%#)', (expectedSha256) => {
    expect(issuePaths(firmwareUploadSchema.safeParse({ ...base, expectedSha256 }))).toEqual([
      'expectedSha256',
    ]);
  });
});

describe('firmwareRolloutSchema', () => {
  const base = {
    firmwareId: 'fw1',
    targetType: RolloutTargetType.All,
    scheduleType: RolloutScheduleType.Immediate,
  };

  it('tüm cihazlara anında dağıtımı kabul eder', () => {
    expect(firmwareRolloutSchema.safeParse(base).success).toBe(true);
  });

  it('zamanlanmış dağıtımda başlangıç zamanı zorunludur', () => {
    const result = firmwareRolloutSchema.safeParse({
      ...base,
      scheduleType: RolloutScheduleType.Scheduled,
    });

    expect(issuePaths(result)).toEqual(['scheduledAt']);
  });

  it('partner/cihaz hedefinde en az bir seçim zorunludur', () => {
    expect(
      issuePaths(firmwareRolloutSchema.safeParse({ ...base, targetType: RolloutTargetType.Partners })),
    ).toEqual(['targetPartnerIds']);
    expect(
      issuePaths(
        firmwareRolloutSchema.safeParse({
          ...base,
          targetType: RolloutTargetType.Devices,
          targetDeviceIds: [],
        }),
      ),
    ).toEqual(['targetDeviceIds']);
  });

  it('formda sunulmayan hedef tiplerini reddeder', () => {
    const result = firmwareRolloutSchema.safeParse({
      ...base,
      targetType: RolloutTargetType.HardwareType,
    });

    expect(issuePaths(result)).toEqual(['targetType']);
  });
});
