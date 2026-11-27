import { describe, expect, it } from 'vitest';
import { registerSchema, settingsSchema } from './authSchema';

const issuePaths = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => i.path.join('.')) ?? [];

describe('registerSchema', () => {
  const valid = {
    firstName: 'Ayşe',
    lastName: 'Yılmaz',
    email: 'ayse@example.com',
    password: '12345678',
    accountType: 'individual' as const,
  };

  it('geçerli kaydı kabul eder', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('geçersiz e-posta ve kısa parolayı reddeder', () => {
    const result = registerSchema.safeParse({ ...valid, email: 'not-an-email', password: '1234567' });

    expect(issuePaths(result).sort()).toEqual(['email', 'password']);
  });
});

describe('settingsSchema', () => {
  it('bireysel hesapta firma alanları zorunlu değildir', () => {
    const result = settingsSchema.safeParse({
      firstName: 'Ali',
      lastName: 'Veli',
      accountType: 'individual',
    });

    expect(result.success).toBe(true);
  });

  it('kurumsal hesapta firma, vergi ve konum alanlarını zorunlu tutar', () => {
    const result = settingsSchema.safeParse({
      firstName: 'Ali',
      lastName: 'Veli',
      accountType: 'corporate',
      companyName: '  ',
    });

    expect(issuePaths(result).sort()).toEqual([
      'companyCityId',
      'companyCountryCode',
      'companyName',
      'taxNumber',
      'taxOffice',
    ]);
  });
});
