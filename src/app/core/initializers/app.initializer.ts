import { Storage } from '@ionic/storage-angular';
import { AUTH_SESSION_KEY, AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';

export function appInitializer(
  storage: Storage,
  authService: AuthService,
  loggerService: LoggerService
): () => Promise<void> {
  return () => {
    loggerService.setLoggerTransports();

    return storage
      .create()
      .then(async () => {
        const authState = await storage.get(AUTH_SESSION_KEY);
        authService.setAuthState(authState);
        loggerService.info('Storage initialized: ', storage.driver);
      })
      .catch((error: Error) => loggerService.fatal('Storage initialization failed: ', error));
  };
}
