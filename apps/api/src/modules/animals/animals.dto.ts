import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { AnimalGender, AnimalStatus } from './animal.enums';

export class CreateAnimalDto {
  @IsString()
  farmId: string;

  @IsString()
  earTag: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsEnum(AnimalGender)
  gender: AnimalGender;

  @IsString()
  animalType: string;

  @IsString()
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
  name?: string;

  @IsOptional()
  @IsEnum(AnimalGender)
  gender?: AnimalGender;

  @IsOptional()
  @IsString()
  animalType?: string;

  @IsOptional()
  @IsString()
  breed?: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsEnum(AnimalStatus)
  status?: AnimalStatus;
}
