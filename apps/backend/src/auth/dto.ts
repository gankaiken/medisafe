import { IsArray, IsEmail, IsIn, IsOptional, IsString, MinLength } from "class-validator";
import { Role } from "@silverguard/contracts";

export class RegisterDto {
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @MinLength(8)
  password!: string;

  @IsIn(["FAMILY", "CLINICIAN", "ADMIN"])
  role!: Role;

  @IsOptional()
  @IsArray()
  linkedPatientIds?: string[];
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

export class RefreshDto {
  @IsString()
  refreshToken!: string;
}

export class LogoutDto {
  @IsString()
  refreshToken!: string;
}
