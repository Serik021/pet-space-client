import { Injectable } from '@angular/core';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { CitiesDTO, CityDTO, CountriesDTO, CountryDTO } from '@tabs/account/models/places.model';
import { Country } from '@tabs/account/models/country';
import { LoggerService } from '@core/logger/logger.service';
import { City } from '@tabs/account/models/city';

@Injectable()
export class PlacesMapper {
  public static readonly NAMESPACE = '[PLACES MAPPER]';

  constructor(private logger: LoggerService) {}

  public mapCountriesResponse(countriesDTO: CountriesDTO): Country[] {
    try {
      if (!countriesDTO || !Array.isArray(countriesDTO)) {
        new TypeError('Not valid Countries response type');
      }

      const validCountries: Country[] = [];

      countriesDTO.forEach((countryDTO: CountryDTO) => {
        const country = new Country(countryDTO);
        const errors = validateSync(country);

        if (errors.length) {
          throw new TypeError('Countries Validation Error: ' + mapErrorListToString(errors));
        }

        validCountries.push(country);
      });

      return validCountries;
    } catch (error) {
      this.logger.error(`${PlacesMapper.NAMESPACE}: ${error}`);
      return [];
    }
  }

  public mapCitiesResponse(citiesDTO: CitiesDTO): City[] {
    try {
      if (!citiesDTO || !Array.isArray(citiesDTO)) {
        new TypeError('Not valid Cities response type');
      }

      const validCities: City[] = [];

      citiesDTO.forEach((cityDTO: CityDTO) => {
        const city = new City(cityDTO);
        const errors = validateSync(city);

        if (errors.length) {
          throw new TypeError('Cities Validation Error: ' + mapErrorListToString(errors));
        }

        validCities.push(city);
      });

      return validCities;
    } catch (error) {
      this.logger.error(`${PlacesMapper.NAMESPACE}: ${error}`);
      return [];
    }
  }
}
