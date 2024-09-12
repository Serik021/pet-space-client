import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'http://localhost:5080/api/';

export const environment: Environment = {
  production: false,
  ...apiLinks(baseUrl),
  featureFlags: {
    enableConsoleLogger: true,
  },
};
