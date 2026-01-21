import { Routes } from '@angular/router';
import { I18nResolver } from '@core/i18n/i18n.resolver';
import { LayoutComponent } from './layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'account',
        loadChildren: () => import('./account/account.routes').then(m => m.routes),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'account',
        },
      },
      {
        path: 'pet',
        loadChildren: () => import('./pet/pet.routes').then(m => m.routes),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'pet',
        },
      },
      {
        path: 'map',
        loadComponent: () => import('@tabs/map/map.page').then(m => m.MapPage),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'map',
        },
      },
      {
        path: 'home',
        loadComponent: () => import('@tabs/home/home.page').then(m => m.HomePage),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'home',
        },
      },
      {
        path: 'chat',
        loadComponent: () => import('./chat/chat.page').then(m => m.ChatPage),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'chat',
        },
      },
      {
        path: '',
        redirectTo: '/home',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
];
