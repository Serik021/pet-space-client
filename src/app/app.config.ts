import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom, provideZonelessChangeDetection } from '@angular/core';
import { PreloadAllModules, provideRouter, RouteReuseStrategy, withPreloading } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { Drivers } from '@ionic/storage';
import { IonicStorageModule } from '@ionic/storage-angular';
import { provideCore } from '@core/core-providers';
import { MissingTranslationHandler, provideTranslateService } from '@ngx-translate/core';
import { CustomMissingTranslationHandler } from '@core/i18n/missing-translation-loader';
import { LoggerService } from '@core/logger/logger.service';
import { Language } from '@core/i18n/language.enum';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { customPageTransition } from '@core/animations/page-transition.animation';
import { routes } from './app.routes';

export const APP_CONFIG: ApplicationConfig = {
  providers: [
    {
      provide: RouteReuseStrategy,
      useClass: IonicRouteStrategy,
    },
    provideIonicAngular({
      loadingSpinner: 'bubbles',
      useSetInputAPI: true,
      mode: 'ios',
      navAnimation: customPageTransition,
    }),
    provideZonelessChangeDetection(),
    provideCore(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptorsFromDi()),
    provideTranslateService({
      defaultLanguage: Language.en,
      missingTranslationHandler: {
        provide: MissingTranslationHandler,
        useClass: CustomMissingTranslationHandler,
        deps: [LoggerService],
      },
    }),
    importProvidersFrom(
      BrowserAnimationsModule,
      IonicStorageModule.forRoot({
        name: '__petSpaceDb',
        driverOrder: [Drivers.LocalStorage, Drivers.IndexedDB],
      }),
      AngularSvgIconModule.forRoot()
    ),
  ],
};
