import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsMongoId,
  MaxLength,
} from 'class-validator';
import { AnimalGender, AnimalStatus } from './animal.enums';
import { MESSAGES } from '../../common/messages';

export class CreateAnimalDto {
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId: string;

  @IsString()
  @MaxLength(64)
  earTag: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsEnum(AnimalGender)
  gender: AnimalGender;

  @IsString()
  @MaxLength(64)
  animalType: string;

  @IsString()
  @MaxLength(64)
  breed: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsEnum(AnimalStatus)
  status?: AnimalStatus;
}

export class UpdateAnimalDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  earTag?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(AnimalGender)
  gender?: AnimalGender;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  animalType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  breed?: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsEnum(AnimalStatus)
  status?: AnimalStatus;
}
