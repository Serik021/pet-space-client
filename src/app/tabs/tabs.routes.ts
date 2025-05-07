import { Routes } from '@angular/router';
import { I18nResolver } from '@core/i18n/i18n.resolver';
import { accountProviders } from '@tabs/account/account.providers';
import { petProviders } from '@tabs/pet/pet.providers';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'account',
        loadChildren: () => import('./account/account.routes').then(m => m.routes),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'account',
        },
        providers: accountProviders,
      },
      {
        path: 'pet',
        loadChildren: () => import('./pet/pet.routes').then(m => m.routes),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'pet',
        },
        providers: petProviders,
      },
      {
        path: 'shop',
        loadComponent: () => import('./shop/shop.page').then(m => m.ShopPage),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'shop',
        },
      },
      {
        path: 'shelter',
        loadComponent: () => import('./shelter/shelter.page').then(m => m.ShelterPage),
        resolve: { i18n: I18nResolver },
        data: {
          i18nSourceName: 'shelter',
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
        redirectTo: '/tabs/account',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/account',
    pathMatch: 'full',
  },
];
