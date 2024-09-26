import { Routes } from '@angular/router';
import { AuthGuard } from '@core/guards/auth.guard';
import { LoginGuard } from '@core/guards/login-route.guard';
import { I18nResolver } from '@core/i18n/i18n.resolver';

export const routes: Routes = [
  {
    path: '',
    resolve: { i18n: I18nResolver },
    data: {
      i18nSourceName: 'global',
    },
    children: [
      {
        path: '',
        loadChildren: () => import('./tabs/tabs.routes').then(m => m.routes),
        canActivate: [AuthGuard],
      },
      {
        path: 'auth',
        loadChildren: () => import('./auth/auth.routes').then(m => m.routes),
        canActivate: [LoginGuard],
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'auth',
        },
      },
    ],
  },
];
