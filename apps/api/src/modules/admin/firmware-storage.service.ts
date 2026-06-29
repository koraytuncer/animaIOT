import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream, promises as fs } from 'fs';
import { join, extname, basename, dirname } from 'path';
import { randomUUID } from 'crypto';
import type { ReadStream } from 'fs';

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

  /** Dosya adı ve path segmentlerinde güvenli karakterler. */
  private safeSegment(value: string): string {
    return value.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  /** Göreli storage key üretir: hardwareType/version/uuid-dosya.bin */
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

  /** Buffer'ı diske yazar; göreli key döner. */
  async save(buffer: Buffer, storageKey: string): Promise<void> {
    const absolutePath = this.resolveAbsolutePath(storageKey);
    await fs.mkdir(dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, buffer);
  }

  /** Dosyayı diskten siler (yoksa sessizce geçer). */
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

  openReadStream(storageKey: string): ReadStream {
    return createReadStream(this.resolveAbsolutePath(storageKey));
  }

  async getFileSize(storageKey: string): Promise<number> {
    const stat = await fs.stat(this.resolveAbsolutePath(storageKey));
    return stat.size;
  }
}
