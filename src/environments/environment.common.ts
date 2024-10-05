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
  validateEmail: string;
  resendValidationCode: string;
}

export interface API {
  auth: AuthAPI;
}

export interface FeatureFlags {
  enableConsoleLogger: boolean;
}
