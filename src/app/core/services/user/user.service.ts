import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, map, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { UserProfile } from '@tabs/account/models/user-profile.model';
import { UserMapper } from '@core/services/user/user.mapper';
import { User } from '@tabs/account/models/user';
import { AuthService } from '@auth/services/auth/auth.service';
import { HttpCache } from '@core/cache/http-cache.decorator';

@Injectable()
export class UserService {
  private user = new BehaviorSubject<User | null>(null);
  public user$ = this.user.asObservable();
  private static readonly USER_CACHE = 'user';

  constructor(
    private http: HttpClient,
    private userMapper: UserMapper,
    private authService: AuthService
  ) {
    this.authService.isLoggedIn$
      .pipe(filter(isLoggedIn => !isLoggedIn))
      .subscribe({ next: () => this.user.next(null) });
  }

  @HttpCache.cache(UserService.USER_CACHE, () => environment.userProfile.userProfile)
  public getUserProfile(): Observable<User> {
    return this.http.get<UserProfile>(environment.userProfile.userProfile).pipe(
      map(user => this.userMapper.mapResponse(user)),
      tap(user => this.user.next(user))
    );
  }

  public updateUserProfile(payload: Partial<User>): Observable<User> {
    return this.http.put<UserProfile>(environment.userProfile.userProfile, payload).pipe(
      map(user => this.userMapper.mapResponse(user)),
      tap(user => {
        HttpCache.setCache(UserService.USER_CACHE, environment.userProfile.userProfile, user);
        this.user.next(user);
      })
    );
  }

  public getProfileImage(): Observable<string> {
    return this.http
      .get<ArrayBuffer>(environment.images.userProfile, { responseType: 'arraybuffer' as 'json' })
      .pipe(map(image => URL.createObjectURL(new Blob([image]))));
  }

  public uploadProfileImage(formData: FormData): Observable<void> {
    return this.http.post<void>(environment.images.userProfile, formData);
  }
}
