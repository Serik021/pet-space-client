import { EnvironmentProviders, Provider } from '@angular/core';
import { INITIALIZERS } from '@core/initializers';
import { INTERCEPTORS } from '@core/interceptors';
import { UserService } from '@core/services/user/user.service';
import { UserMapper } from '@core/services/user/user.mapper';
import { TimeBasedCache } from '@core/cache/time-based-cache';

const SERVICES = [
  UserService,
  {
    provide: 'UserCache',
    useClass: TimeBasedCache,
  },
];

const MAPPERS = [UserMapper];

export function provideCore(): (EnvironmentProviders | Provider)[] {
  return [...INITIALIZERS, ...INTERCEPTORS, ...SERVICES, ...MAPPERS];
}
