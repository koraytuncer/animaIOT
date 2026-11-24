import * as bcrypt from 'bcrypt';

export const BCRYPT_ROUNDS = 10;

/**
 * Kullanıcı bulunamadığında da bcrypt karşılaştırması yapılabilsin diye tutulan
 * sabit hash (rastgele bir parolanın özeti). İlk kullanımda bir kez üretilir.
 */
let dummyHash: string | undefined;

/**
 * Parola doğrulaması — `passwordHash` yoksa (kullanıcı bulunamadı) bile aynı maliyetli
 * karşılaştırmayı yapar; böylece yanıt süresinden "bu e-posta kayıtlı mı" bilgisi sızmaz.
 */
export async function verifyPassword(
  password: string,
  passwordHash: string | undefined,
): Promise<boolean> {
  if (!passwordHash) {
    dummyHash ??= await bcrypt.hash('timing-equalisation-placeholder', BCRYPT_ROUNDS);
    await bcrypt.compare(password, dummyHash);
    return false;
  }
  return bcrypt.compare(password, passwordHash);
}
