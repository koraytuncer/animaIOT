import { Transform } from 'class-transformer';
import { IsIn, IsISO8601, IsMongoId, IsOptional } from 'class-validator';
import { AUDIT_ACTION_VALUES } from '@repo/types';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { MESSAGES } from '../../../common/messages';

/** Boş string filtreleri "filtre yok" sayılır (istemciler boş alan gönderebiliyor). */
const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value);

/** Denetim günlüğü liste filtreleri — hepsi opsiyonel, doğrulanmadan sorguya girmez. */
export class AuditLogQueryDto extends PaginationQueryDto {
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(AUDIT_ACTION_VALUES)
  action?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  adminUserId?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsISO8601()
  from?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsISO8601()
  to?: string;
}
