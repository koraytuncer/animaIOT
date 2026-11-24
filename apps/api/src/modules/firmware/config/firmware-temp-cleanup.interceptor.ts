import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { promises as fs } from 'fs';
import { finalize, type Observable } from 'rxjs';

/**
 * Firmware yuklemesinde multer'in diske yazdigi gecici dosyayi istek bitince siler.
 * FileInterceptor'dan ONCE (dista) tanimlanmalidir: DTO dogrulamasi veya servis hata
 * verirse handler gecici dosyayi temizleyemez; burada her durumda temizlenir.
 * Basarili yuklemede dosya depoya tasinmis olur — ENOENT sessizce yok sayilir.
 */
@Injectable()
export class FirmwareTempCleanupInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context
      .switchToHttp()
      .getRequest<{ file?: { path?: string } }>();

    return next.handle().pipe(
      finalize(() => {
        const tempPath = request.file?.path;
        if (tempPath) void fs.unlink(tempPath).catch(() => undefined);
      }),
    );
  }
}
