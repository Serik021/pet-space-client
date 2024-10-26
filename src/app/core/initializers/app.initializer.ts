import { Storage } from '@ionic/storage-angular';
import { AuthService } from '@auth/services/auth/auth.service';
import { AUTH_SESSION_KEY } from '@auth/services/storage/storage-keys';
import { LoggerService } from '@core/logger/logger.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ThemeService } from '@auth/services/theme.service';

export function appInitializer(
  storage: Storage,
  authService: AuthService,
  logger: LoggerService,
  i18nService: I18nService,
  themeService: ThemeService
): () => Promise<void> {
  return async () => {
    logger.setLoggerTransports();

    return storage
      .create()
      .then(async () => {
        logger.info('Storage initialized: ', storage.driver);

        const authState = await storage.get(AUTH_SESSION_KEY);
        authService.setAuthState(authState);

        const language = await i18nService.getDeviceLanguage();
        i18nService.use(language);

        const theme = await themeService.getTheme();
        themeService.setTheme(theme);
      })
      .catch((error: Error) => logger.fatal('Storage initialization failed: ', error));
  };
}
