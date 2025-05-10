import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'http://63.176.165.70:5080';
const baseApiUrl = `${baseUrl}/api`;

export const environment: Environment = {
  production: true,
  baseUrl,
  ...apiLinks(baseApiUrl),
  featureFlags: {
    enableConsoleLogger: true,
  },
};
