import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'response_message';

/**
 * Endpoint başarılı döndüğünde standart response'un `message` alanına yazılır.
 * Frontend bu mesajı merkezi toast'ta gösterir.
 */
export const ResponseMessage = (message: string) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);
