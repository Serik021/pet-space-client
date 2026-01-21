import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '@environment';
import { UserProfile } from '@tabs/account/models/user-profile.model';
import { UserMapper } from '@core/services/user/user.mapper';
import { User } from '@tabs/account/models/user';
import { ApiService } from '@core/services/api.service';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  private apiService = inject(ApiService);
  private userMapper = inject(UserMapper);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[USER PROFILE API]';
  private static readonly IMAGES_NAMESPACE = '[IMAGES API]';

  public getUserProfile(): Observable<User> {
    return this.apiService.get<UserProfile>(environment.userProfile.userProfile).pipe(
      map(user => this.userMapper.mapResponse(user)),
      catchError(error => this.handleError(UserApiService.NAMESPACE, 'Get user profile', error))
    );
  }

  public updateUserProfile(payload: Partial<User>): Observable<User> {
    return this.apiService.put<UserProfile>(environment.userProfile.userProfile, payload).pipe(
      map(user => this.userMapper.mapResponse(user)),
      catchError(error => this.handleError(UserApiService.NAMESPACE, 'Update user profile', error))
    );
  }

  public getProfileImage(): Observable<string> {
    return this.apiService.getArrayBuffer(environment.images.userProfile).pipe(
      map(image => URL.createObjectURL(new Blob([image]))),
      catchError(error => this.handleError(UserApiService.IMAGES_NAMESPACE, 'Get profile image', error))
    );
  }

  public uploadProfileImage(formData: FormData): Observable<string> {
    return this.apiService
      .post<string>(environment.images.userProfile, formData, { responseType: 'text' })
      .pipe(catchError(error => this.handleError(UserApiService.IMAGES_NAMESPACE, 'Upload profile image', error)));
  }

  private handleError(namespace: string, message: string, error: Error): Observable<never> {
    this.logger.error(`${namespace} ${message}: `, error);
    return throwError(() => error);
  }
}
