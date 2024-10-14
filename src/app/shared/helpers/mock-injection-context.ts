import {
  createEnvironmentInjector,
  EnvironmentInjector,
  Injector,
  Provider,
  runInInjectionContext,
} from '@angular/core';

export const mockInjectionContext = <T>(providers: Provider[]) => {
  const injector = createEnvironmentInjector(providers, Injector.create({ providers }) as EnvironmentInjector);

  return (runInMockedContext: () => T) => runInInjectionContext(injector, runInMockedContext);
};
