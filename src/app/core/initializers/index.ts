import { APP_INITIALIZER, ENVIRONMENT_INITIALIZER, Provider } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { appInitializer } from '@core/initializers/app.initializer';
import { AuthService } from '@auth/services/auth/auth.service';
import { CORE_GUARD, coreEnvironmentInitializer } from '@core/initializers/core.initializer';
import { LoggerService } from '@core/logger/logger.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ThemeService } from '@auth/services/theme.service';

export const INITIALIZERS: Provider[] = [
  {
    provide: APP_INITIALIZER,
    useFactory: appInitializer,
    deps: [Storage, AuthService, LoggerService, I18nService, ThemeService],
    multi: true,
  },
  {
    provide: CORE_GUARD,
    useValue: 'CORE_GUARD',
  },
  {
    provide: ENVIRONMENT_INITIALIZER,
    multi: true,
    useFactory: coreEnvironmentInitializer,
  },
];
