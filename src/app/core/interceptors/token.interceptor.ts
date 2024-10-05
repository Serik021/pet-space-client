import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { from, Observable } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { StorageService } from '@auth/services/storage/storage.service';
import { AUTH_SESSION_KEY } from '@auth/services/storage/storage-keys';
import { AuthSession } from '@auth/models/auth-session.model';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(private storageService: StorageService) {}

  public intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return from(this.storageService.get<AuthSession>(AUTH_SESSION_KEY)).pipe(
      mergeMap((session: AuthSession) => {
        let req = request;

        if (session && session.token) {
          req = request.clone({
            setHeaders: {
              Authorization: `Bearer ${session.token}`,
            },
          });
        }

        return next.handle(req);
      })
    );
  }
}
