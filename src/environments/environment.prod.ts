import { Environment } from './environment.common';
import { apiLinks } from './common-api';

const baseUrl = 'https://2429vgeaz6.execute-api.eu-central-1.amazonaws.com/dev/api';

export const environment: Environment = {
  production: true,
  ...apiLinks(baseUrl),
  featureFlags: {
    enableConsoleLogger: false,
  },
};
