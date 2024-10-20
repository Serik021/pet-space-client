import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { NavController } from '@ionic/angular/standalone';
import { BehaviorSubject, catchError, from, Observable, switchMap, throwError } from 'rxjs';
import { filter, map, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session.model';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@auth/auth.mapper';
import { LoginPayload, RegisterPayload, ResetPasswordPayload, VerifyEmailPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { UnauthorizedService } from '@core/services/unauthorized.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { AUTH_SESSION_KEY } from '@auth/services/storage/storage-keys';
import { VerificationType } from '@shared/enums/verification-type.enum';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private authSessionSubject = new BehaviorSubject<AuthSession | null>(null);
  public isLoggedIn$ = this.authSessionSubject.pipe(map(session => !!session?.token));
  public token$ = this.authSessionSubject.pipe(map(session => session?.token));

  constructor(
    private http: HttpClient,
    private authMapper: AuthMapper,
    private loggerService: LoggerService,
    private unauthorizedService: UnauthorizedService,
    private storageService: StorageService,
    private navController: NavController
  ) {
    this.authSessionSubject.pipe(filter(state => state === null)).subscribe({
      next: () => this.navController.navigateRoot(['/', 'auth', 'login']),
    });
  }

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.http.post<AuthResponse>(environment.auth.login, credentials).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      tap((session: AuthSession) => this.setAuthState(session))
    );
  }

  public logout(): Observable<void> {
    return this.token$.pipe(
      switchMap(token => this.http.post<void>(environment.auth.revokeToken, { token })),
      tap(() => this.setAuthState(null)),
      catchError((error: HttpErrorResponse) => {
        this.setAuthState(null);
        return throwError(() => error);
      })
    );
  }

  public register(registerPayload: RegisterPayload): Observable<void> {
    return this.http.post<void>(environment.auth.register, registerPayload);
  }

  public setAuthState(session: AuthSession | null): void {
    session
      ? void this.storageService.set(AUTH_SESSION_KEY, session)
      : void this.storageService.remove(AUTH_SESSION_KEY);

    this.authSessionSubject.next(session);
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

        error instanceof HttpErrorResponse
          ? this.loggerService.httpFatal(message, error)
          : this.loggerService.fatal(message, error);

        this.setAuthState(null);
        return throwError(() => error);
      })
    );
  }

  public verifyEmail(verifyEmailPayload: VerifyEmailPayload, verificationType: VerificationType): Observable<void> {
    return this.http.post<void>(environment.auth.verifyEmail, {
      ...verifyEmailPayload,
      verificationType,
    });
  }

  public resendVerificationCode(email: string, verificationType: VerificationType): Observable<void> {
    return this.http.post<void>(environment.auth.resendValidationCode, { email, verificationType });
  }

  public forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(environment.auth.forgotPassword, { email });
  }

  public resetPassword(resetPasswordPayload: ResetPasswordPayload): Observable<void> {
    return this.http.post<void>(environment.auth.resetPassword, resetPasswordPayload);
  }
}
