export interface AuthResponse {
  token: string;
  refreshToken: string;
  success: boolean;
  errors: string[];
}
