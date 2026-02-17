import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import { environment } from '@environment';
import { PushNotificationDTO } from '@core/services/push-notification/push-notification-dto';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class PushNotificationApiService {
  private apiService = inject(ApiService);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[PUSH NOTIFICATION API]';

  public subscribeToPushNotifications(pushNotificationDTO: PushNotificationDTO): Observable<void> {
    return this.apiService
      .post<void>(environment.pushNotifications.subscribe, pushNotificationDTO)
      .pipe(catchError(error => this.handleError('Subscribe to push notifications', error)));
  }

  public unsubscribeFromPushNotifications(token: string): Observable<void> {
    return this.apiService
      .delete<void>(environment.pushNotifications.unsubscribe, {
        body: `"${token}"`,
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(catchError(error => this.handleError('Unsubscribe from push notifications', error)));
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.httpFatal(`${PushNotificationApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
