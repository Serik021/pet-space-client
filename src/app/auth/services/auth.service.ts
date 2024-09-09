import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '@environment';
import { AuthSession } from '@auth/models/auth-session.model';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthMapper } from '@auth/auth.mapper';
import { LoginPayload, RegisterPayload } from '@auth/models/auth.model';

@Injectable()
export class AuthService {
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
    return this.http
      .post<AuthResponse>(environment.auth.login, credentials)
      .pipe(map((authResponse: AuthResponse) => this.authMapper.mapResponse(authResponse)));
  }
}
