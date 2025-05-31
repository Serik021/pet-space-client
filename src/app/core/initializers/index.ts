import { inject, provideAppInitializer, provideEnvironmentInitializer, EnvironmentProviders } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { appInitializer } from '@core/initializers/app.initializer';
import { AuthService } from '@core/services/auth/auth.service';
import { coreEnvironmentInitializer } from '@core/initializers/core.initializer';
import { LoggerService } from '@core/logger/logger.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ThemeService } from '@core/services/theme.service';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';

export const INITIALIZERS: EnvironmentProviders[] = [
  provideAppInitializer(() => {
    const initializerFn = appInitializer(
      inject(Storage),
      inject(AuthService),
      inject(LoggerService),
      inject(I18nService),
      inject(ThemeService),
      inject(MeasurementUnitService)
    );
    return initializerFn();
  }),
  provideEnvironmentInitializer(() => {
    const initializerFn = coreEnvironmentInitializer();
    return initializerFn();
  }),
];
