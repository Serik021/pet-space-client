export interface UserProfile {
  id: string;
  lastName: string;
  firstName: string;
  email: string;
  imageId: string;
  countryCode: string;
  phoneNumber: string;
  dateOfBirth: string;
  address: Address;
}

export interface Address {
  country: string;
  countryId: string;
  city: string;
  cityId: string;
  cityFullName: string;
}
