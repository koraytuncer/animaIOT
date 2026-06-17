import { IsString, IsOptional, IsMongoId } from 'class-validator';
import { MESSAGES } from '../../common/messages';

export class CreateFarmDto {
  @IsString()
  name: string;

  @IsMongoId({ message: MESSAGES.common.invalidId })
  cityId: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  districtId?: string;
}

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  cityId?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  districtId?: string;
}
