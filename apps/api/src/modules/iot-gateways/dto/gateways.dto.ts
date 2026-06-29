import {
  IsString,
  IsOptional,
  IsNumber,
  IsObject,
  Min,
} from 'class-validator';

export class CreateGatewayDto {
  @IsString()
  gatewayCode: string;

  @IsString()
  name: string;

  @IsNumber()
  @Min(1)
  frequency: number;

  @IsOptional()
  @IsObject()
  location?: { lat: number; lng: number; address?: string };
}

export class UpdateGatewayDto {
  @IsOptional()
  @IsString()
  gatewayCode?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  frequency?: number;

  @IsOptional()
  @IsObject()
  location?: { lat: number; lng: number; address?: string };
}
