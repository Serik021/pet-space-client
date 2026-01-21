import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CitiesPayload, CountriesPayload } from '@tabs/account/models/places.model';
import { I18nService } from '@core/i18n/i18n.service';
import { Country } from '@tabs/account/models/country';
import { City } from '@tabs/account/models/city';
import { PlacesApiService } from '@tabs/account/services/places/places-api.service';

@Injectable({ providedIn: 'root' })
export class PlacesService {
  private placesApiService = inject(PlacesApiService);
  private i18nService = inject(I18nService);

  public getCountries(payload: CountriesPayload): Observable<Country[]> {
    const country404 = 'ChIJ-yRniZpWPEURE_YRZvj9CRQ';
    const country404ClosestFriend = 'ChIJgUit4oQl2kYREIzsgdGhAAA';

    return this.placesApiService
      .getCountries(payload, this.i18nService.currentLanguage)
      .pipe(map(countries => countries.filter(c => c.id !== country404 && c.id !== country404ClosestFriend)));
  }

  public getCities(payload: CitiesPayload): Observable<City[]> {
    return this.placesApiService.getCities(payload, this.i18nService.currentLanguage);
  }
}
