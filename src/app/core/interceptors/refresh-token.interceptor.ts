import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { NavController } from '@ionic/angular/standalone';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from '@auth/services/auth.service';
import { AuthSession } from '@auth/models/auth-session.model';

@Injectable()
export class RefreshTokenInterceptor implements HttpInterceptor {
  private refreshTokenInProgress = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(
    private authService: AuthService,
    private navController: NavController
  ) {}

  public intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError(error => {
        if (error.status === 401) {
          if (!this.refreshTokenInProgress) {
            this.refreshTokenInProgress = true;
            this.refreshTokenSubject.next(null);

            return this.authService.refreshToken().pipe(
              switchMap((session: AuthSession) => {
                this.refreshTokenInProgress = false;
                this.refreshTokenSubject.next(session.refreshToken);

                return next.handle(this.addAuthenticationToken(request, session.token));
              }),
              catchError((err: Error) => {
                this.refreshTokenInProgress = false;
                void this.authService.setAuthState(null);
                void this.navController.navigateRoot(['/', 'auth', 'login']);
                return throwError(() => err);
              })
            );
          }

          return this.refreshTokenSubject.pipe(
            filter(refreshToken => refreshToken !== null),
            switchMap(() => this.authService.token$),
            filter(token => token !== undefined),
            take(1),
            switchMap((token: string) => next.handle(this.addAuthenticationToken(request, token)))
          );
        }

        return throwError(() => error);
      })
    );
  }

  private addAuthenticationToken(request: HttpRequest<unknown>, accessToken: string): HttpRequest<unknown> {
    if (accessToken) {
      return request.clone({
        headers: request.headers.set('Authorization', `Bearer ${accessToken}`),
      });
    }

    return request;
  }
}
