import { IsString, IsOptional, IsIn, IsArray, IsObject, IsMongoId } from 'class-validator';
import { FirmaStatus, FIRMA_STATUS_VALUES } from '@repo/types';
import { MESSAGES } from '../../../common/messages';

export class UpdateFirmDto {
  @IsOptional()
  @IsIn(FIRMA_STATUS_VALUES)
  status?: FirmaStatus;

  @IsOptional()
  @IsString()
  webhookUrl?: string;

  @IsOptional()
  @IsObject()
  deviceDefaults?: Record<string, unknown>;
}

export class AssignDevicesDto {
  @IsArray()
  @IsMongoId({ each: true, message: MESSAGES.common.invalidId })
  deviceIds: string[];
}
