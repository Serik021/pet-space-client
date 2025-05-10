import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'http://localhost:5080';
const baseApiUrl = `${baseUrl}/api`;

export const environment: Environment = {
  production: false,
  baseUrl,
  ...apiLinks(baseApiUrl),
  featureFlags: {
    enableConsoleLogger: true,
  },
};
