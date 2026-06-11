import { IsString, IsOptional } from 'class-validator';

export class CreateFarmDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  city?: string;
}

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  city?: string;
}
