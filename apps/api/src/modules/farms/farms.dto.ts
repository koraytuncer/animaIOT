import { IsString, IsOptional } from 'class-validator';

export class CreateFarmDto {
  @IsString()
  name: string;

  @IsString()
  cityCode: string;

  @IsOptional()
  @IsString()
  districtCode?: string;
}

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  cityCode?: string;

  @IsOptional()
  @IsString()
  districtCode?: string;
}
