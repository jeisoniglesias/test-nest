import { Transform } from "class-transformer";
import { IsEmail, IsString, MinLength, IsOptional } from "class-validator";

export class RegisterDto {
  @IsEmail({}, { message: "El email no es válido" })
  email: string;

  @IsString()
  @Transform(({ value }) => String(value))
  @IsString()
  @MinLength(6, { message: "La contraseña debe tener al menos 6 caracteres" })
  password: string;

  @IsString()
  @IsOptional()
  fullName?: string;
}

export class LoginDto {
  @IsEmail({}, { message: "El email no es válido" })
  email: string;

  @IsString()
  password: string;
}
