import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'TBD';

export const environment: Environment = {
  production: true,
  ...apiLinks(baseUrl),
  featureFlags: {
    enableConsoleLogger: false,
  },
};
