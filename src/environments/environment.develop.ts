import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'http://63.176.165.70:5080/api';

export const environment: Environment = {
  production: true,
  ...apiLinks(baseUrl),
  featureFlags: {
    enableConsoleLogger: true,
  },
};
