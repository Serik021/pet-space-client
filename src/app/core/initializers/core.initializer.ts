import { inject, InjectionToken } from '@angular/core';

export const CORE_GUARD: InjectionToken<string> = new InjectionToken<string>('CORE_GUARD');

export function coreEnvironmentInitializer(): () => Promise<void> {
  return async () => {
    const coreGuard = inject(CORE_GUARD, {
      skipSelf: true,
      optional: true,
    });

    if (coreGuard) {
      throw new TypeError('provideCore() can ony be used once per application');
    }
  };
}
