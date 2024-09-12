import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = ''; // To be provided after API production deploy

export const environment: Environment = {
  production: true,
  ...apiLinks(baseUrl),
  featureFlags: {
    enableConsoleLogger: false,
  },
};
