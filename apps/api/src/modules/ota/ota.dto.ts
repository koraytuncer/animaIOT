import { IsString } from 'class-validator';

export class CreateFirmwareDto {
  @IsString()
  version: string;

  @IsString()
  url: string;

  @IsString()
  sha256: string;
}
