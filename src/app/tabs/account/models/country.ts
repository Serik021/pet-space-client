import { IsString } from 'class-validator';
import { CountryDTO } from '@tabs/account/models/places.model';

export class Country {
  @IsString()
  public readonly id: string;

  @IsString()
  public readonly name: string;

  @IsString()
  public readonly fullName: string;

  constructor(countryDTO: CountryDTO) {
    this.id = countryDTO.id;
    this.name = countryDTO.name;
    this.fullName = countryDTO.fullName;
  }
}
