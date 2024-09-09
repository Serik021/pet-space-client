import { IsArray, IsBoolean, IsString } from 'class-validator';
import { AuthResponse } from '@auth/models/auth-response.model';

export class AuthSession {
  @IsString()
  public readonly token: string;

  @IsString()
  public readonly refreshToken: string;

  @IsBoolean()
  public readonly success: boolean;

  @IsArray()
  @IsString({ each: true })
  public readonly errors: string[];

  constructor(authResponse: AuthResponse) {
    this.token = authResponse.token;
    this.refreshToken = authResponse.refreshToken;
    this.success = authResponse.success;
    this.errors = authResponse.errors;
  }
}
