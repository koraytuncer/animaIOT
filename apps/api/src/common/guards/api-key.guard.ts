import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from '../../modules/firms/firma.schema';
import { MESSAGES } from '../messages';

/** ApiKeyGuard tarafindan dogrulanmis firma bilgisi — req.firma icin. */
export interface ApiKeyRequest {
  firma: { id: string };
}

/**
 * Firma entegrasyon API'si (pull) icin apiKey ile kimlik dogrulama.
 * `x-api-key` header'ini okur, firmayi bulur ve req.firma'ya iliştirir.
 * JWT yerine kullanilir — firmanin surü yönetim yazilimi bu key ile veri çeker.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    @InjectModel(Firma.name) private readonly firmaModel: Model<FirmaDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<ApiKeyRequest & { headers: Record<string, string> }>();
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException(MESSAGES.firms.error.invalidApiKey);
    }

    const firma = await this.firmaModel.findOne({ apiKey });
    if (!firma || firma.status !== FirmaStatus.Active) {
      throw new UnauthorizedException(MESSAGES.firms.error.invalidApiKey);
    }

    req.firma = { id: firma._id.toString() };
    return true;
  }
}
