import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';

@Injectable({
  providedIn: 'root',
})
export class ImagesService {
  private static readonly IMAGES_CACHE = 'images';

  constructor(private http: HttpClient) {}

  @HttpCache.cache(ImagesService.IMAGES_CACHE, (imageId: string) => environment.images.imageById(imageId))
  public getImageById(imageId: string): Observable<string> {
    return this.http
      .get<ArrayBuffer>(environment.images.imageById(imageId), { responseType: 'arraybuffer' as 'json' })
      .pipe(
        map(image => URL.createObjectURL(new Blob([image]))),
        shareReplay({ bufferSize: 1, refCount: true })
      );
  }
}
