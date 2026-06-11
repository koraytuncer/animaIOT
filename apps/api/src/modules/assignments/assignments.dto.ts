import { IsMongoId } from 'class-validator';
import { MESSAGES } from '../../common/messages';

export class CreateAssignmentDto {
  @IsMongoId({ message: MESSAGES.common.invalidId })
  animalId: string;

  @IsMongoId({ message: MESSAGES.common.invalidId })
  deviceId: string;
}
