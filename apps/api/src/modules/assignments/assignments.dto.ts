import { IsString } from 'class-validator';

export class CreateAssignmentDto {
  @IsString()
  animalId: string;

  @IsString()
  deviceId: string;
}
