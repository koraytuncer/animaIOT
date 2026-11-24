import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/** Sayfalama verilmediğinde bile bir liste endpoint'inin döndürebileceği azami kayıt. */
export const MAX_LIST_LIMIT = 5000;

/**
 * Opsiyonel sayfalama — `?page=1&limit=50`.
 * Yanıt şekli değişmez (dizi döner); verilmezse `MAX_LIST_LIMIT` güvenlik sınırı uygulanır.
 */
export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_LIST_LIMIT)
  limit?: number;
}

export interface ListWindow {
  skip: number;
  limit: number;
}

/** page/limit'i skip/limit'e çevirir; limit her durumda `MAX_LIST_LIMIT` ile sınırlıdır. */
export function resolveListWindow(
  query?: { page?: number; limit?: number },
  defaultLimit: number = MAX_LIST_LIMIT,
): ListWindow {
  const limit = Math.min(Math.max(query?.limit ?? defaultLimit, 1), MAX_LIST_LIMIT);
  const page = Math.max(query?.page ?? 1, 1);
  return { skip: (page - 1) * limit, limit };
}
