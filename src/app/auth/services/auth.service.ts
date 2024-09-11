import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session.model';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@auth/auth.mapper';
import { LoginPayload, RegisterPayload } from '@auth/models/auth.model';

export const AUTH_SESSION_KEY = 'authSession';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private authSessionSubject = new BehaviorSubject<AuthSession | null>(null);
  public isLoggedIn$ = this.authSessionSubject.pipe(map(session => !!session?.token));

  constructor(
    private http: HttpClient,
    private authMapper: AuthMapper
  ) {}

  public register(body: RegisterPayload): Observable<AuthSession> {
    return this.http
      .post<AuthResponse>(environment.auth.register, body)
      .pipe(map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)));
  }

  public login(credentials: LoginPayload): Observable<AuthSession> {
    return this.http.post<AuthResponse>(environment.auth.login, credentials).pipe(
      map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)),
      tap((session: AuthSession) => this.authSessionSubject.next(session))
    );
  }

  public setAuthState(session: AuthSession): void {
    this.authSessionSubject.next(session);
  }
}
