import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { ImageApiService } from '@core/services/images/image-api.service';

@Injectable({ providedIn: 'root' })
export class ImageService {
  private imageApiService = inject(ImageApiService);

  public static readonly IMAGES_CACHE = 'images';

  @HttpCache.cache(ImageService.IMAGES_CACHE, (imageId: string) => environment.images.imageById(imageId))
  public getImageById(imageId: string): Observable<string> {
    return this.imageApiService.getImageById(imageId);
  }
}
