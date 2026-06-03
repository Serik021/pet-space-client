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
  googleClientIds: {
    web: '427356094074-q3gkmi234q5mrsmdf05fr72ueb7c9op7.apps.googleusercontent.com',
    android: '427356094074-6jiu6nafe7hukodja2d153qb8mtgh0ui.apps.googleusercontent.com',
    ios: '427356094074-nbt0r76ulfdjacng4vojer9doif10575.apps.googleusercontent.com',
  },
  appleClientIds: {
    web: '',
    ios: 'com.docdevo.petspace',
  },
};
