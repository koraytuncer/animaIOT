import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

/** Varsayılan üst sınır: 50 MB */
export const DEFAULT_FIRMWARE_MAX_BYTES = 50 * 1024 * 1024;

export function getFirmwareMaxBytes(): number {
  const mb = Number(process.env.FIRMWARE_MAX_FILE_SIZE_MB ?? 50);
  if (!Number.isFinite(mb) || mb <= 0) {
    return DEFAULT_FIRMWARE_MAX_BYTES;
  }
  return mb * 1024 * 1024;
}

/**
 * Multer upload ayarları.
 * `storage` verilmezse multer varsayılan olarak memoryStorage kullanır (buffer).
 */
export function createFirmwareUploadOptions(maxBytes = getFirmwareMaxBytes()): MulterOptions {
  return {
    limits: { fileSize: maxBytes },
  };
}

/** İzin verilen firmware dosya uzantıları — servis katmanında doğrulanır. */
export const FIRMWARE_ALLOWED_EXTENSIONS = new Set(['.bin', '.hex', '.fw']);
