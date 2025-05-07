import { EnvironmentProviders, Provider } from '@angular/core';
import { INITIALIZERS } from '@core/initializers';
import { INTERCEPTORS } from '@core/interceptors';
import { UserService } from '@core/services/user/user.service';
import { UserMapper } from '@core/services/user/user.mapper';

const SERVICES = [UserService];
const MAPPERS = [UserMapper];

export function provideCore(): (EnvironmentProviders | Provider)[] {
  return [...INITIALIZERS, ...INTERCEPTORS, ...SERVICES, ...MAPPERS];
}
