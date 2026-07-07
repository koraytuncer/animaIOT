import { SetMetadata } from '@nestjs/common';

export const RAW_RESPONSE_KEY = 'rawResponse';

/** TransformInterceptor zarfını atlar — SSE/stream gibi ham yanıt döndüren route'lar için. */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);
