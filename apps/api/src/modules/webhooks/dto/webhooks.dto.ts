import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsUrl,
  MaxLength,
} from 'class-validator';

/**
 * Sema/format on kontrolu. Ic ag / localhost / http(prod) reddi servis katmaninda
 * (WebhookDispatcherService.assertUrlAllowed) ve her gonderimde DNS cozumuyle yapilir.
 */
const WEBHOOK_URL_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
  require_tld: false,
};

export class CreateWebhookDto {
  @IsString()
  name: string;

  @IsUrl(WEBHOOK_URL_OPTIONS)
  @MaxLength(2048)
  url: string;

  @IsArray()
  @IsString({ each: true })
  events: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateWebhookDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUrl(WEBHOOK_URL_OPTIONS)
  @MaxLength(2048)
  url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  events?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
