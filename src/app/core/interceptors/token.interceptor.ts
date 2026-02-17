import { Injectable, inject } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { from, Observable } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { AuthSession } from '@auth/models/auth-session';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  private storageService = inject(StorageService);

  public intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return from(this.storageService.get<AuthSession>(StorageKeys.AuthSession)).pipe(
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
