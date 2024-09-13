import { IsNumber, IsString } from 'class-validator';
import { AuthResponse } from '@auth/models/auth-response.model';

export class AuthSession {
  @IsString()
  public readonly token: string;

  @IsString()
  public readonly refreshToken: string;

  @IsNumber()
  public readonly expirationTime: number;

  constructor(authResponse: AuthResponse) {
    this.token = authResponse.token;
    this.refreshToken = authResponse.refreshToken;
    this.expirationTime = authResponse.expirationTime;
  }
}
