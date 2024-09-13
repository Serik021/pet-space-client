import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, Observable, throwError } from 'rxjs';
import { AlertService } from '@core/services/alert-service';
import { StorageService } from '@auth/services/storage.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private alertsService: AlertService,
    private storageService: StorageService
  ) {}

  public intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError(error => {
        if (error instanceof HttpErrorResponse) {
          this.handleServerSideError(error);
        }

        return throwError(() => error);
      })
    );
  }

  private handleServerSideError(error: HttpErrorResponse): void {
    switch (error.status) {
      case 400:
        void this.alertsService.error({ message: error?.error?.metadata?.message ?? 'Bad Request' });
        break;
      case 401:
        void this.alertsService.error({ message: 'Unauthorized' });
        void this.router.navigate(['/login']);
        void this.storageService.clear();
        break;
      case 403:
        void this.alertsService.error({ message: 'Forbidden access' });
        break;
      case 500:
        void this.alertsService.error({ message: 'Internal server error' });
        break;
    }
  }
}
