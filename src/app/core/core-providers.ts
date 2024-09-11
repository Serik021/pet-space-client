import { Provider } from '@angular/core';
import { INITIALIZERS } from '@core/initializers';
import { INTERCEPTORS } from '@core/interceptors';

export function provideCore(): Provider[] {
  return [...INITIALIZERS, ...INTERCEPTORS];
}
