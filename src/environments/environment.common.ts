import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';

export type Environment = EnvironmentCommon & API;

export type EnvironmentCommon = {
  production: boolean;
  baseUrl: string;
  featureFlags: FeatureFlags;
};

export interface API {
  auth: AuthAPI;
  places: PlacesAPI;
  userProfile: UserProfileAPI;
  pet: PetAPI;
  images: ImagesAPI;
  medicalEvent: MedicalEventAPI;
}

export interface FeatureFlags {
  enableConsoleLogger: boolean;
}

export interface AuthAPI {
  login: string;
  register: string;
  externalLogin: string;
  refreshToken: string;
  revokeToken: string;
  verifyEmail: string;
  resendValidationCode: string;
  forgotPassword: string;
  resetPassword: string;
}

export interface PlacesAPI {
  countries: string;
  cities: string;
}

export interface UserProfileAPI {
  userProfile: string;
}

export interface PetAPI {
  petProfile: string;
  petTypes: string;
  petBreeds: (petType: PetTypes) => string;
  petGenders: (petType: PetTypes) => string;
  petColors: (petType: PetTypes) => string;
  myPets: string;
  replaceImage: (petProfileId: string) => string;
}

export interface ImagesAPI {
  userProfile: string;
  imageById: (imageId: string) => string;
}

export interface MedicalEventAPI {
  eventById: string;
  eventList: string;
  createEvent: (petId: string) => string;
  updateEvent: (eventId: string) => string;
  deleteEvent: (eventId: string) => string;
  notification: (eventId: string) => string;
  notificationById: (eventId: string, notificationId: string) => string;
}
