import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'https://petspace.world';
const baseApiUrl = `${baseUrl}/api`;

export const environment: Environment = {
  production: true,
  baseUrl,
  ...apiLinks(baseApiUrl),
  featureFlags: {
    enableConsoleLogger: false,
  },
};
