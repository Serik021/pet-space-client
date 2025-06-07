import { Injectable, inject } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { ModalService } from '@core/services/modal.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private modalService = inject(ModalService);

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
      void this.modalService.error([{ key: 'internal_server_error' }], 1500);
    }
  }
}
