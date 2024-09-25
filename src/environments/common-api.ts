import { API } from './environment.common';

export const apiLinks = (baseUrl: string): Pick<API, 'auth'> => ({
  auth: {
    login: baseUrl + '/auth/login',
    register: baseUrl + '/auth/register',
    externalLogin: baseUrl + '/auth/external-login',
    refreshToken: baseUrl + '/auth/refresh-token',
    revokeToken: baseUrl + '/auth/revoke-token',
  },
});
