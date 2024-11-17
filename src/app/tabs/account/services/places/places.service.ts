import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environment';
import { CitiesPayload, CitiesDTO, CountriesPayload, CountriesDTO } from '@tabs/account/models/places.model';
import { I18nService } from '@core/i18n/i18n.service';
import { Country } from '@tabs/account/models/country';
import { City } from '@tabs/account/models/city';
import { PlacesMapper } from '@tabs/account/services/places/places.mapper';

@Injectable()
export class PlacesService {
  constructor(
    private http: HttpClient,
    private i18nService: I18nService,
    private placesMapper: PlacesMapper
  ) {}

  public getCountries(payload: CountriesPayload): Observable<Country[]> {
    return this.http
      .get<CountriesDTO>(environment.places.countries, {
        params: { ...payload, languageCode: this.i18nService.currentLanguage },
      })
      .pipe(map((countries: CountriesDTO) => this.placesMapper.mapCountriesResponse(countries)));
  }

  public getCities(payload: CitiesPayload): Observable<City[]> {
    return this.http
      .get<CitiesDTO>(environment.places.cities, {
        params: { ...payload, languageCode: this.i18nService.currentLanguage },
      })
      .pipe(map((cities: CitiesDTO) => this.placesMapper.mapCitiesResponse(cities)));
  }
}
