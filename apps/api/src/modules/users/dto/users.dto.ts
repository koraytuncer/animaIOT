import {
  IsString,
  IsOptional,
  IsEmail,
  IsIn,
  MinLength,
} from 'class-validator';
import { ADMIN_ROLE_VALUES, AdminRole } from '@repo/types';

export class CreateAdminUserDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsIn(ADMIN_ROLE_VALUES)
  role: AdminRole;

  @IsString()
  @MinLength(8)
  password: string;
}

export class UpdateAdminUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsIn(ADMIN_ROLE_VALUES)
  role?: AdminRole;
}
