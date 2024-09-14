import { inject, InjectionToken } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';

export const CORE_GUARD: InjectionToken<string> = new InjectionToken<string>('CORE_GUARD');

export function coreEnvironmentInitializer(i18nService: I18nService): () => Promise<void> {
  return async () => {
    const coreGuard = inject(CORE_GUARD, {
      skipSelf: true,
      optional: true,
    });

    if (coreGuard) {
      throw new TypeError('provideCore() can ony be used once per application');
    }

    const language = await i18nService.getDeviceLanguage();
    i18nService.use(language);
  };
}
