import { API } from './environment.common';

export const apiLinks = (baseUrl: string): API => ({
  auth: {
    login: baseUrl + '/auth/login',
    register: baseUrl + '/auth/register',
    externalLogin: baseUrl + '/auth/external-login',
    refreshToken: baseUrl + '/auth/refresh-token',
    revokeToken: baseUrl + '/auth/revoke-token',
    verifyEmail: baseUrl + '/auth/verify-email',
    resendValidationCode: baseUrl + '/auth/resend-validation-code',
    forgotPassword: baseUrl + '/auth/forgot-password',
    resetPassword: baseUrl + '/auth/reset-password',
  },
  places: {
    countries: baseUrl + '/places/countries',
    cities: baseUrl + '/places/cities',
  },
  userProfile: {
    userProfile: baseUrl + '/user-profile',
  },
  images: {
    userProfile: baseUrl + '/images/user-profile',
  },
});
