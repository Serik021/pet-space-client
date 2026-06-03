import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@core/services/auth/auth.mapper';
import {
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  ExternalAuthDto,
} from '@auth/models/auth.model';
import { UnauthorizedService } from '@core/services/unauthorized.service';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { ApiService } from '@core/services/api.service';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private apiService = inject(ApiService);
  private unauthorizedService = inject(UnauthorizedService);
  private authMapper = inject(AuthMapper);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[AUTH API]';

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.apiService.post<AuthResponse>(environment.auth.login, credentials).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      catchError(error => this.handleError('Login', error))
    );
  }

  public logout(refreshToken: string, deviceToken?: string): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.revokeToken, { token: refreshToken, deviceToken })
      .pipe(catchError(error => this.handleError('Logout', error)));
  }

  public register(registerPayload: RegisterPayload): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.register, registerPayload)
      .pipe(catchError(error => this.handleError('Register', error)));
  }

  public refreshToken(refreshToken?: string): Observable<AuthSession> {
    return this.unauthorizedService.http
      .post<AuthResponse>(environment.auth.refreshToken, { token: refreshToken })
      .pipe(
        map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
        catchError(error => {
          const message = `${AuthApiService.NAMESPACE} Refresh token error: `;
          error instanceof HttpErrorResponse
            ? this.logger.httpFatal(message, error)
            : this.logger.fatal(message, error);

          return throwError(() => error);
        })
      );
  }

  public verifyEmail(verifyEmailPayload: VerifyEmailPayload, verificationType: VerificationType): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.verifyEmail, { ...verifyEmailPayload, verificationType })
      .pipe(catchError(error => this.handleError('Verify email', error)));
  }

  public resendVerificationCode(email: string, verificationType: VerificationType): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.resendValidationCode, { email, verificationType })
      .pipe(catchError(error => this.handleError('Resend verification code', error)));
  }

  public forgotPassword(email: string): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.forgotPassword, { email })
      .pipe(catchError(error => this.handleError('Forgot password', error)));
  }

  public resetPassword(resetPasswordPayload: ResetPasswordPayload): Observable<void> {
    return this.apiService
      .post<void>(environment.auth.resetPassword, resetPasswordPayload)
      .pipe(catchError(error => this.handleError('Reset password', error)));
  }

  public externalLogin(externalAuth: ExternalAuthDto): Observable<AuthSession> {
    return this.apiService.post<AuthResponse>(environment.auth.externalLogin, externalAuth).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      catchError(error => this.handleError('External login', error))
    );
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.httpFatal(`${AuthApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
