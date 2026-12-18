import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Permission, Role } from '@prisma/client';

export class SaveStaffDto {
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  email!: string;

  @IsString()
  @MinLength(2, { message: 'Employee full name must be at least 2 characters.' })
  name!: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  branch?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsEnum(Role)
  role!: Role;

  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions!: Permission[];

  @IsBoolean()
  active!: boolean;
}
