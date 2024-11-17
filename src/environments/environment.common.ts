export type Environment = EnvironmentCommon & API;

export type EnvironmentCommon = {
  production: boolean;
  featureFlags: FeatureFlags;
};

export interface API {
  auth: AuthAPI;
  places: PlacesAPI;
  userProfile: UserProfileAPI;
  images: ImagesAPI;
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

export interface ImagesAPI {
  userProfile: string;
}
