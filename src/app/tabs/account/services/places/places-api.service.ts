import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '@environment';
import { CitiesPayload, CitiesDTO, CountriesPayload, CountriesDTO } from '@tabs/account/models/places.model';
import { Country } from '@tabs/account/models/country';
import { City } from '@tabs/account/models/city';
import { PlacesMapper } from '@tabs/account/services/places/places.mapper';
import { ApiService } from '@core/services/api.service';
import { Language } from '@core/i18n/language.enum';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class PlacesApiService {
  private apiService = inject(ApiService);
  private placesMapper = inject(PlacesMapper);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[PLACES API]';

  public getCountries(payload: CountriesPayload, languageCode: Language): Observable<Country[]> {
    return this.apiService
      .get<CountriesDTO>(environment.places.countries, { params: { ...payload, languageCode } })
      .pipe(
        map((countries: CountriesDTO) => this.placesMapper.mapCountriesResponse(countries)),
        catchError(error => this.handleError('Search countries', error))
      );
  }

  public getCities(payload: CitiesPayload, languageCode: Language): Observable<City[]> {
    return this.apiService.get<CitiesDTO>(environment.places.cities, { params: { ...payload, languageCode } }).pipe(
      map((cities: CitiesDTO) => this.placesMapper.mapCitiesResponse(cities)),
      catchError(error => this.handleError('Search cities', error))
    );
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.httpFatal(`${PlacesApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
