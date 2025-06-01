import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { ImageApiService } from '@core/services/images/image-api.service';

@Injectable()
export class ImageService {
  public static readonly IMAGES_CACHE = 'images';

  constructor(private imageApiService: ImageApiService) {}

  @HttpCache.cache(ImageService.IMAGES_CACHE, (imageId: string) => environment.images.imageById(imageId))
  public getImageById(imageId: string): Observable<string> {
    return this.imageApiService.getImageById(imageId);
  }
}
