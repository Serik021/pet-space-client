import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'TBD';
const baseApiUrl = `${baseUrl}/api`;

export const environment: Environment = {
  production: true,
  baseUrl,
  ...apiLinks(baseApiUrl),
  featureFlags: {
    enableConsoleLogger: false,
  },
};
