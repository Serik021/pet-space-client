import { Injectable, inject } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { DialogService } from '@core/services/dialog.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private dialogService = inject(DialogService);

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
    if (error.status >= 500) {
      void this.dialogService.error([{ key: 'internal_server_error' }], 1500);
    }
  }
}
