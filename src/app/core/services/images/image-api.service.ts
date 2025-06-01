import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '@environment';
import { ApiService } from '@core/services/api.service';
import { LoggerService } from '@core/logger/logger.service';

@Injectable()
export class ImageApiService {
  private static readonly NAMESPACE = '[IMAGES API]';

  constructor(
    private apiService: ApiService,
    private logger: LoggerService
  ) {}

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
