import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PartnerStatus } from '@repo/types';
import { Partner, PartnerDocument } from '../../modules/partners/partner.schema';
import { MESSAGES } from '../messages';
import { hashApiKey } from '../utils/api-key.util';

/** ApiKeyGuard tarafindan dogrulanmis partner bilgisi — req.partner icin. */
export interface ApiKeyRequest {
  partner: { id: string };
}

/**
 * Partner entegrasyon API'si (pull) icin apiKey ile kimlik dogrulama.
 * `x-api-key` header'ini okur, partneri bulur ve req.partner'a iliştirir.
 * JWT yerine kullanilir — partnerin surü yönetim yazilimi bu key ile veri çeker.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    @InjectModel(Partner.name) private readonly partnerModel: Model<PartnerDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<ApiKeyRequest & { headers: Record<string, string> }>();
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException(MESSAGES.partners.error.invalidApiKey);
    }

    const partner = await this.partnerModel.findOne({ apiKey: hashApiKey(apiKey) });
    if (!partner || partner.status !== PartnerStatus.Active) {
      throw new UnauthorizedException(MESSAGES.partners.error.invalidApiKey);
    }

    req.partner = { id: partner._id.toString() };
    return true;
  }
}
