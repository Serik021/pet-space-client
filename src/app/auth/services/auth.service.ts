import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, catchError, from, Observable, switchMap, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session.model';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@auth/auth.mapper';
import { LoginPayload, RegisterPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { UnauthorizedService } from '@core/services/unauthorized.service';
import { StorageService } from '@auth/services/storage.service';

export const AUTH_SESSION_KEY = 'authSession';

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
    private storageService: StorageService
  ) {}

  public register(body: RegisterPayload): Observable<AuthSession> {
    return this.http
      .post<AuthResponse>(environment.auth.register, body)
      .pipe(map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)));
  }

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.http.post<AuthResponse>(environment.auth.login, credentials).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      tap((session: AuthSession) => this.setAuthState(session))
    );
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

        // TODO: Implement logout
        return throwError(() => error);
      })
    );
  }
}
