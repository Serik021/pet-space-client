import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CitiesPayload, CountriesPayload } from '@tabs/account/models/places.model';
import { I18nService } from '@core/i18n/i18n.service';
import { Country } from '@tabs/account/models/country';
import { City } from '@tabs/account/models/city';
import { PlacesApiService } from '@tabs/account/services/places/places-api.service';

@Injectable()
export class PlacesService {
  private placesApiService = inject(PlacesApiService);
  private i18nService = inject(I18nService);

  public getCountries(payload: CountriesPayload): Observable<Country[]> {
    return this.placesApiService.getCountries(payload, this.i18nService.currentLanguage);
  }

  public getCities(payload: CitiesPayload): Observable<City[]> {
    return this.placesApiService.getCities(payload, this.i18nService.currentLanguage);
  }
}
