import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { ApiService } from '@core/services/api.service';

@Injectable({
  providedIn: 'root',
})
export class ImagesService {
  private static readonly IMAGES_CACHE = 'images';

  constructor(private apiService: ApiService) {}

  @HttpCache.cache(ImagesService.IMAGES_CACHE, (imageId: string) => environment.images.imageById(imageId))
  public getImageById(imageId: string): Observable<string> {
    return this.apiService.getArrayBuffer(environment.images.imageById(imageId)).pipe(
      map(image => URL.createObjectURL(new Blob([image]))),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }
}
