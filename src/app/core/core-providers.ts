import { EnvironmentProviders, Provider } from '@angular/core';
import { INITIALIZERS } from '@core/initializers';
import { INTERCEPTORS } from '@core/interceptors';

export function provideCore(): (EnvironmentProviders | Provider)[] {
  return [...INITIALIZERS, ...INTERCEPTORS];
}
