import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { PreloadAllModules, provideRouter, RouteReuseStrategy, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { Drivers } from '@ionic/storage';
import { IonicStorageModule } from '@ionic/storage-angular';
import { provideCore } from '@core/core-providers';
import { routes } from './app.routes';

export const APP_CONFIG: ApplicationConfig = {
  providers: [
    {
      provide: RouteReuseStrategy,
      useClass: IonicRouteStrategy,
    },
    provideIonicAngular({
      loadingSpinner: 'bubbles',
    }),
    provideCore(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptorsFromDi()),
    importProvidersFrom(
      IonicStorageModule.forRoot({
        name: '__petSpaceDb',
        driverOrder: [Drivers.LocalStorage, Drivers.IndexedDB],
      })
    ),
  ],
};
