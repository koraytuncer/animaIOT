import { IsString, IsOptional, IsMongoId, MaxLength } from 'class-validator';
import { MESSAGES } from '../../common/messages';

export class CreateFarmDto {
  @IsString()
  @MaxLength(200)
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
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  cityId?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  districtId?: string;
}
