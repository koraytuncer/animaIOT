import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { Types } from 'mongoose';
import { MESSAGES } from '../messages';

/**
 * Route param / query'deki id'leri Mongo'ya gitmeden doğrular.
 * undefined geçirilir (opsiyonel query paramları için, örn. ?farmId).
 */
@Injectable()
export class ParseObjectIdPipe
  implements PipeTransform<string | undefined, string | undefined>
{
  transform(value: string | undefined) {
    if (value === undefined) return value;
    if (!Types.ObjectId.isValid(value)) {
      throw new BadRequestException(MESSAGES.common.invalidId);
    }
    return value;
  }
}
