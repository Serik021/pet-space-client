export interface CountriesPayload {
  term: string;
  languageCode?: string;
}

export interface CitiesPayload extends CountriesPayload {
  countryId: string;
}

export interface PlaceDTO {
  id: string;
  name: string;
  fullName: string;
}

export type CountryDTO = PlaceDTO;
export type CountriesDTO = CountryDTO[];

export type CityDTO = PlaceDTO;
export type CitiesDTO = CityDTO[];
