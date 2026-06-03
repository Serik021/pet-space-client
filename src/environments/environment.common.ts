import { PetTypes } from '@tabs/pet/models/pet/pet-types';

export type Environment = EnvironmentCommon & API;

export type EnvironmentCommon = {
  production: boolean;
  baseUrl: string;
  featureFlags: FeatureFlags;
  googleClientIds: GoogleClientIds;
  appleClientIds: AppleClientIds;
};

export interface GoogleClientIds {
  web?: string;
  android?: string;
  ios?: string;
}

export interface AppleClientIds {
  web?: string;
  ios?: string;
}

export interface API {
  auth: AuthAPI;
  places: PlacesAPI;
  userProfile: UserProfileAPI;
  pet: PetAPI;
  images: ImagesAPI;
  medicalEvent: MedicalEventAPI;
  pushNotifications: PushNotificationsAPI;
}

interface FeatureFlags {
  enableConsoleLogger: boolean;
}

interface AuthAPI {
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

interface PlacesAPI {
  countries: string;
  cities: string;
}

interface UserProfileAPI {
  userProfile: string;
}

interface PetAPI {
  petProfile: string;
  petTypes: string;
  petBreeds: (petType: PetTypes) => string;
  petGenders: (petType: PetTypes) => string;
  myPets: string;
  replaceImage: (petProfileId: string) => string;
}

interface ImagesAPI {
  userProfile: string;
  imageById: (imageId: string) => string;
}

interface MedicalEventAPI {
  eventById: string;
  eventList: string;
  createEvent: (petId: string) => string;
  updateEvent: (eventId: string) => string;
  deleteEvent: (eventId: string) => string;
  notification: (eventId: string) => string;
  notificationById: (eventId: string, notificationId: string) => string;
}

interface PushNotificationsAPI {
  subscribe: string;
  unsubscribe: string;
}
