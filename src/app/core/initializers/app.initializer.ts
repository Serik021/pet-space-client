import { signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { AuthService } from '@core/services/auth/auth.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { LoggerService } from '@core/logger/logger.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ThemeService } from '@core/services/theme.service';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';

export function appInitializer(
  storage: Storage,
  authService: AuthService,
  logger: LoggerService,
  i18nService: I18nService,
  themeService: ThemeService,
  measurementsUnitService: MeasurementUnitService
): () => Promise<void> {
  return async () => {
    logger.setLoggerTransports();

    return storage
      .create()
      .then(async () => {
        logger.info('Storage initialized: ', storage.driver);

        const authState = await storage.get(StorageKeys.AuthSession);
        authService.setAuthState(authState);

        const language = await i18nService.getDeviceLanguage();
        i18nService.use(language);

        const theme = await themeService.getTheme();
        themeService.setTheme(theme);

        const measurementUnit = await storage.get(StorageKeys.MeasurementUnit);
        measurementsUnitService.measurementUnit = signal(measurementUnit ?? MeasurementUnit.Kg);
      })
      .catch((error: Error) => logger.fatal('Storage initialization failed: ', error));
  };
}
