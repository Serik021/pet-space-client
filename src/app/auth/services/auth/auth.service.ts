import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NavController } from '@ionic/angular/standalone';
import { BehaviorSubject, catchError, finalize, from, Observable, switchMap, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@auth/services/auth/auth.mapper';
import { LoginPayload, RegisterPayload, ResetPasswordPayload, VerifyEmailPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { UnauthorizedService } from '@core/services/unauthorized.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { AUTH_SESSION_KEY } from '@auth/services/storage/storage-keys';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { ApiService } from '@core/services/api.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private authSessionSubject = new BehaviorSubject<AuthSession | null>(null);
  public isLoggedIn$ = this.authSessionSubject.pipe(map(session => !!session?.token));
  public token$ = this.authSessionSubject.pipe(map(session => session?.token));

  constructor(
    private apiService: ApiService,
    private authMapper: AuthMapper,
    private logger: LoggerService,
    private unauthorizedService: UnauthorizedService,
    private storageService: StorageService,
    private navController: NavController
  ) {}

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.apiService.post<AuthResponse>(environment.auth.login, credentials).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      tap((session: AuthSession) => this.setAuthState(session))
    );
  }

  public logout(): Observable<void> {
    return from(this.storageService.get<AuthSession>(AUTH_SESSION_KEY)).pipe(
      switchMap(session => this.apiService.post<void>(environment.auth.revokeToken, { token: session.refreshToken })),
      finalize(() => this.setAuthState(null, true))
    );
  }

  public register(registerPayload: RegisterPayload): Observable<void> {
    return this.apiService.post<void>(environment.auth.register, registerPayload);
  }

  public setAuthState(session: AuthSession | null, navigateToLoginPage = false): void {
    session
      ? void this.storageService.set(AUTH_SESSION_KEY, session)
      : void this.storageService.remove(AUTH_SESSION_KEY);

    this.authSessionSubject.next(session);

    if (navigateToLoginPage && !session) {
      void this.navController.navigateRoot(['/', 'auth', 'login']);
    }
  }

  public refreshToken(): Observable<AuthSession> {
    return from(this.storageService.get<AuthSession>(AUTH_SESSION_KEY)).pipe(
      switchMap((session: AuthSession) =>
        this.unauthorizedService.http.post<AuthResponse>(environment.auth.refreshToken, {
          token: session?.refreshToken,
        })
      ),
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      tap((session: AuthSession) => this.setAuthState(session)),
      catchError(error => {
        const message = 'Unable to refresh token: ';

        error instanceof HttpErrorResponse ? this.logger.httpFatal(message, error) : this.logger.fatal(message, error);

        this.setAuthState(null, true);
        return throwError(() => error);
      })
    );
  }

  public verifyEmail(verifyEmailPayload: VerifyEmailPayload, verificationType: VerificationType): Observable<void> {
    return this.apiService.post<void>(environment.auth.verifyEmail, {
      ...verifyEmailPayload,
      verificationType,
    });
  }

  public resendVerificationCode(email: string, verificationType: VerificationType): Observable<void> {
    return this.apiService.post<void>(environment.auth.resendValidationCode, { email, verificationType });
  }

  public forgotPassword(email: string): Observable<void> {
    return this.apiService.post<void>(environment.auth.forgotPassword, { email });
  }

  public resetPassword(resetPasswordPayload: ResetPasswordPayload): Observable<void> {
    return this.apiService.post<void>(environment.auth.resetPassword, resetPasswordPayload);
  }
}
