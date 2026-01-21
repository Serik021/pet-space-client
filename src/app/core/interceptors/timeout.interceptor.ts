import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError, timeout, TimeoutError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LoggerService } from '@core/logger/logger.service';

@Injectable()
export class TimeoutInterceptor implements HttpInterceptor {
  private logger = inject(LoggerService);
  private readonly DEFAULT_TIMEOUT = 20_000;

  public intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const timeoutValue = req.headers.get('timeout') || this.DEFAULT_TIMEOUT;
    const timeoutValueNumeric = Number(timeoutValue);

    return next.handle(req).pipe(
      timeout(timeoutValueNumeric),
      catchError(error => {
        if (error instanceof TimeoutError) {
          this.logger.error('Request timeout:', req.url);
          return throwError(() => new Error('Request timeout - please try again'));
        }

        return throwError(() => error);
      })
    );
  }
}
