import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'account',
        loadComponent: () => import('../account/account.page').then(m => m.AccountPage),
      },
      {
        path: 'pet',
        loadComponent: () => import('../pet/pet.page').then(m => m.PetPage),
      },
      {
        path: 'shop',
        loadComponent: () => import('../shop/shop.page').then(m => m.ShopPage),
      },
      {
        path: 'shelter',
        loadComponent: () => import('../shelter/shelter.page').then(m => m.ShelterPage),
      },
      {
        path: 'chat',
        loadComponent: () => import('../chat/chat.page').then(m => m.ChatPage),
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
