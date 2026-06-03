import { Injectable, inject } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { BehaviorSubject, catchError, finalize, from, Observable, switchMap, throwError } from 'rxjs';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { AuthSession } from '@auth/models/auth-session';
import {
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  ExternalAuthDto,
} from '@auth/models/auth.model';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { AuthApiService } from '@core/services/auth/auth-api.service';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { PushNotificationService } from '@core/services/push-notification/push-notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authApiService = inject(AuthApiService);
  private storageService = inject(StorageService);
  private navController = inject(NavController);
  private pushNotificationService = inject(PushNotificationService);

  private authSessionSubject = new BehaviorSubject<AuthSession | null>(null);
  public isLoggedIn$ = this.authSessionSubject.pipe(map(session => !!session?.token));
  public token$ = this.authSessionSubject.pipe(map(session => session?.token));

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.authApiService.login(credentials).pipe(tap((session: AuthSession) => this.setAuthState(session)));
  }

  public logout(): Observable<void> {
    return from(this.storageService.get<AuthSession>(StorageKeys.AuthSession)).pipe(
      withLatestFrom(this.pushNotificationService.deviceToken$),
      switchMap(([session, deviceToken]) => this.authApiService.logout(session.refreshToken, deviceToken)),
      finalize(() => this.setAuthState(null, true))
    );
  }

  public register(registerPayload: RegisterPayload): Observable<void> {
    return this.authApiService.register(registerPayload);
  }

  public setAuthState(session: AuthSession | null, navigateToLoginPage = false): void {
    session
      ? void this.storageService.set(StorageKeys.AuthSession, session)
      : void this.storageService.remove(StorageKeys.AuthSession);

    this.authSessionSubject.next(session);

    if (navigateToLoginPage && !session) {
      HttpCache.clearAll();
      void this.navController.navigateRoot(['/', 'auth', 'login']);
    }
  }

  public refreshToken(): Observable<AuthSession> {
    return from(this.storageService.get<AuthSession>(StorageKeys.AuthSession)).pipe(
      switchMap((session: AuthSession) => this.authApiService.refreshToken(session?.refreshToken)),
      tap((session: AuthSession) => this.setAuthState(session)),
      catchError(error => {
        this.setAuthState(null, true);
        return throwError(() => error);
      })
    );
  }

  public verifyEmail(verifyEmailPayload: VerifyEmailPayload, verificationType: VerificationType): Observable<void> {
    return this.authApiService.verifyEmail(verifyEmailPayload, verificationType);
  }

  public resendVerificationCode(email: string, verificationType: VerificationType): Observable<void> {
    return this.authApiService.resendVerificationCode(email, verificationType);
  }

  public forgotPassword(email: string): Observable<void> {
    return this.authApiService.forgotPassword(email);
  }

  public resetPassword(resetPasswordPayload: ResetPasswordPayload): Observable<void> {
    return this.authApiService.resetPassword(resetPasswordPayload);
  }

  public externalLogin(externalAuth: ExternalAuthDto): Observable<AuthSession> {
    return this.authApiService
      .externalLogin(externalAuth)
      .pipe(tap((session: AuthSession) => this.setAuthState(session)));
  }
}
