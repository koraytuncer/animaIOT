import { IsISO8601, IsMongoId, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MESSAGES } from '../../common/messages';

/** GET /animals/check-ear-tag sorgu parametreleri. */
export class CheckEarTagQueryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  earTag: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  excludeId?: string;
}

/** GET /animals/:id/history tarih aralığı — ISO 8601, ikisi de opsiyonel. */
export class AnimalHistoryQueryDto {
  @IsOptional()
  @IsISO8601()
  from?: string;

  @IsOptional()
  @IsISO8601()
  to?: string;
}
