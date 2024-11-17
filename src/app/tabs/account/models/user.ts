import { IsEmail, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UserProfile } from '@tabs/account/models/user-profile.model';
import 'reflect-metadata';

export class Address {
  @IsString()
  @IsOptional()
  public readonly country?: string;

  @IsString()
  @IsOptional()
  public readonly countryId?: string;

  @IsString()
  @IsOptional()
  public readonly city?: string;

  @IsString()
  @IsOptional()
  public readonly cityId?: string;

  @IsString()
  @IsOptional()
  public readonly cityFullName?: string;

  constructor(address: Address) {
    this.country = address?.country;
    this.countryId = address?.countryId;
    this.city = address?.city;
    this.cityFullName = address?.cityFullName;
    this.cityId = address?.cityId;
  }
}

export class User {
  @IsString()
  public readonly id: string;

  @IsString()
  @IsOptional()
  public readonly lastName: string;

  @IsString()
  @IsOptional()
  public readonly firstName: string;

  @IsEmail()
  public readonly email: string;

  @IsString()
  @IsOptional()
  public readonly imageId: string;

  @IsString()
  @IsOptional()
  public readonly countryCode: string;

  @IsString()
  @IsOptional()
  public readonly phoneNumber: string;

  @IsString()
  @IsOptional()
  public readonly dateOfBirth: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Address)
  public readonly address?: Address;

  constructor(user: UserProfile) {
    this.id = user.id;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.email = user.email;
    this.imageId = user.imageId;
    this.countryCode = user.countryCode;
    this.phoneNumber = user.phoneNumber;
    this.dateOfBirth = user.dateOfBirth;
    this.address = new Address(user.address);
  }
}
