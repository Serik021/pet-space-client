import { Storage } from '@ionic/storage-angular';
import { AUTH_SESSION_KEY, AuthService } from '@auth/services/auth.service';

export function appInitializer(storage: Storage, authService: AuthService) {
  return () => {
    return storage
      .create()
      .then(async () => {
        const authState = await storage.get(AUTH_SESSION_KEY);
        authService.setAuthState(authState);
        console.log('Storage initialized: ', storage);
      })
      .catch((err: Error) => {
        console.error('Storage initialization failed', err);
      });
  };
}
