export type Environment = EnvironmentCommon & API;

export type EnvironmentCommon = {
  production: boolean;
  featureFlags: FeatureFlags;
};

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

export interface API {
  auth: AuthAPI;
  places: PlacesAPI;
}

export interface FeatureFlags {
  enableConsoleLogger: boolean;
}
