export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface ResetPasswordPayload {
  email: string;
  resetCode: string;
  newPassword: string;
}

export interface ExternalAuthDto {
  externalProvider: ExternalProvider;
  idToken: string;
}

export enum ExternalProvider {
  Google,
  Apple,
}
