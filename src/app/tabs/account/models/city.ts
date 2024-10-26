import { IsString } from 'class-validator';
import { CityDTO } from '@tabs/account/models/places.model';

export class City {
  @IsString()
  public readonly id: string;

  @IsString()
  public readonly name: string;

  @IsString()
  public readonly fullName: string;

  constructor(countryDTO: CityDTO) {
    this.id = countryDTO.id;
    this.name = countryDTO.name;
    this.fullName = countryDTO.fullName;
  }
}
