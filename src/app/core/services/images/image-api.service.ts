import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '@environment';
import { ApiService } from '@core/services/api.service';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class ImageApiService {
  private apiService = inject(ApiService);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[IMAGES API]';

  public getImageById(imageId: string): Observable<string> {
    return this.apiService.getArrayBuffer(environment.images.imageById(imageId)).pipe(
      map(image => URL.createObjectURL(new Blob([image]))),
      catchError(error => this.handleError('Get image by id', error))
    );
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.error(`${ImageApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
