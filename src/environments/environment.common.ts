export type Environment = EnvironmentCommon & API;

export type EnvironmentCommon = {
  production: boolean;
};

export interface AuthAPI {
  login: string;
  register: string;
  externalLogin: string;
  refreshToken: string;
  revokeToken: string;
}

export interface API {
  auth: AuthAPI;
}
