import { Injectable, inject } from '@angular/core';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { CitiesDTO, CityDTO, CountriesDTO, CountryDTO } from '@tabs/account/models/places.model';
import { Country } from '@tabs/account/models/country';
import { LoggerService } from '@core/logger/logger.service';
import { City } from '@tabs/account/models/city';

@Injectable({ providedIn: 'root' })
export class PlacesMapper {
  private logger = inject(LoggerService);

  public static readonly NAMESPACE = '[PLACES MAPPER]';

  public mapCountriesResponse(countriesDTO: CountriesDTO): Country[] {
    if (!countriesDTO || !Array.isArray(countriesDTO)) {
      new TypeError('Not valid Countries response type');
    }

    const validCountries: Country[] = [];

    countriesDTO.forEach((countryDTO: CountryDTO) => {
      try {
        const country = new Country(countryDTO);
        const errors = validateSync(country);

        if (errors.length) {
          throw new TypeError('Countries Validation Error: ' + mapErrorListToString(errors));
        }

        validCountries.push(country);
      } catch (error) {
        this.logger.error(`${PlacesMapper.NAMESPACE}: ${error}`);
      }
    });

    return validCountries;
  }

  public mapCitiesResponse(citiesDTO: CitiesDTO): City[] {
    if (!citiesDTO || !Array.isArray(citiesDTO)) {
      new TypeError('Not valid Cities response type');
    }

    const validCities: City[] = [];

    citiesDTO.forEach((cityDTO: CityDTO) => {
      try {
        const city = new City(cityDTO);
        const errors = validateSync(city);

        if (errors.length) {
          throw new TypeError('Cities Validation Error: ' + mapErrorListToString(errors));
        }

        validCities.push(city);
      } catch (error) {
        this.logger.error(`${PlacesMapper.NAMESPACE}: ${error}`);
      }
    });

    return validCities;
  }
}
