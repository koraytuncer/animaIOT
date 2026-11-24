import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream, promises as fs } from 'fs';
import { join, extname, basename, dirname } from 'path';
import { randomUUID } from 'crypto';
import type { ReadStream } from 'fs';

export interface ByteRange {
  /** Dahil — ilk bayt. */
  start: number;
  /** Dahil — son bayt. */
  end: number;
}

/**
 * Firmware binary deposu — YEREL DISK.
 *
 * NOT: Dosyalar API surecinin diskindedir; gecici (ephemeral) konteynerlerde yeniden
 * dagitimda kaybolur ve birden fazla instance arasinda paylasilmaz. Uretimde kalici bir
 * volume baglanmali veya bu sinif nesne deposuna (S3 vb.) tasinmalidir
 * (bkz. docs/architecture.md "Tek instance varsayımları").
 */
@Injectable()
export class FirmwareStorageService implements OnModuleInit {
  private readonly logger = new Logger(FirmwareStorageService.name);
  private rootPath = '';

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    this.rootPath = this.config.get<string>(
      'FIRMWARE_STORAGE_PATH',
      join(process.cwd(), 'storage', 'firmware'),
    );
    await fs.mkdir(this.rootPath, { recursive: true });
    this.logger.log(`Firmware storage: ${this.rootPath}`);
  }

  private safeSegment(value: string): string {
    return value.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  buildStorageKey(hardwareType: string, version: string, originalName: string): string {
    const safeName = this.safeSegment(basename(originalName));
    const ext = extname(safeName) || '.bin';
    const base = safeName.replace(ext, '') || 'firmware';
    const fileName = `${randomUUID()}-${base}${ext}`;
    return join(
      this.safeSegment(hardwareType),
      this.safeSegment(version),
      fileName,
    ).replace(/\\/g, '/');
  }

  async save(buffer: Buffer, storageKey: string): Promise<void> {
    const absolutePath = this.resolveAbsolutePath(storageKey);
    await fs.mkdir(dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, buffer);
  }

  /**
   * Yukleme sirasinda diske yazilmis gecici dosyayi depoya tasir (bellege almadan).
   * Farkli disk/volume ise rename EXDEV verir — kopyala + sil'e duser.
   */
  async saveFromPath(sourcePath: string, storageKey: string): Promise<void> {
    const absolutePath = this.resolveAbsolutePath(storageKey);
    await fs.mkdir(dirname(absolutePath), { recursive: true });
    try {
      await fs.rename(sourcePath, absolutePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
      await fs.copyFile(sourcePath, absolutePath);
      await fs.unlink(sourcePath).catch(() => undefined);
    }
  }

  async delete(storageKey: string): Promise<void> {
    try {
      await fs.unlink(this.resolveAbsolutePath(storageKey));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }

  resolveAbsolutePath(storageKey: string): string {
    const normalized = storageKey.replace(/\\/g, '/');
    if (normalized.includes('..')) {
      throw new Error('Invalid storage key');
    }
    return join(this.rootPath, normalized);
  }

  /** `range` verilirse yalnizca o bayt araligi okunur (HTTP Range / kaldigi yerden indirme). */
  openReadStream(storageKey: string, range?: ByteRange): ReadStream {
    return createReadStream(
      this.resolveAbsolutePath(storageKey),
      range ? { start: range.start, end: range.end } : undefined,
    );
  }

  async getFileSize(storageKey: string): Promise<number> {
    const stat = await fs.stat(this.resolveAbsolutePath(storageKey));
    return stat.size;
  }

  /** Depo kok dizini erisilebilir/yazilabilir mi — health/readiness gostergeleri icin. */
  async isWritable(): Promise<boolean> {
    try {
      await fs.access(this.rootPath, fs.constants.W_OK);
      return true;
    } catch {
      return false;
    }
  }
}
