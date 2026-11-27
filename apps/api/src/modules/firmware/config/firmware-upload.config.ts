import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { tmpdir } from 'os';
import { extname } from 'path';
import { ADMIN_FIRMWARE_MESSAGES } from '../../../common/messages';

/** Varsayılan üst sınır: 50 MB */
export const DEFAULT_FIRMWARE_MAX_BYTES = 50 * 1024 * 1024;

/** İzin verilen firmware dosya uzantıları. */
export const FIRMWARE_ALLOWED_EXTENSIONS = new Set(['.bin', '.hex', '.fw']);

export function getFirmwareMaxBytes(): number {
  const mb = Number(process.env.FIRMWARE_MAX_FILE_SIZE_MB ?? 50);
  if (!Number.isFinite(mb) || mb <= 0) {
    return DEFAULT_FIRMWARE_MAX_BYTES;
  }
  return mb * 1024 * 1024;
}

export function isAllowedFirmwareFileName(fileName: string): boolean {
  return FIRMWARE_ALLOWED_EXTENSIONS.has(extname(fileName).toLowerCase());
}

/**
 * Multer upload ayarları.
 * - diskStorage: dosya bellege (Buffer) alinmaz, isletim sistemi gecici dizinine akitilir.
 *   Es zamanli birkac 50 MB'lik yukleme API surecinin bellegini tuketemez.
 * - fileFilter: uzanti, dosyanin tamami okunmadan ONCE kontrol edilir.
 * Gecici dosyayi kalici depoya tasimak/silmek FirmwareService'in sorumlulugundadir.
 */
export function createFirmwareUploadOptions(maxBytes = getFirmwareMaxBytes()): MulterOptions {
  return {
    storage: diskStorage({
      destination: tmpdir(),
      filename: (_req, _file, callback) =>
        callback(null, `animaiot-fw-upload-${randomUUID()}.tmp`),
    }),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter: (_req, file, callback) => {
      if (!isAllowedFirmwareFileName(file.originalname)) {
        callback(
          new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidFileType),
          false,
        );
        return;
      }
      callback(null, true);
    },
  };
}
