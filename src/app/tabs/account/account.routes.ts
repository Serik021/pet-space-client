import { Routes } from '@angular/router';
import { AccountPage } from '@tabs/account/account.page';
import { ProfileComponent } from '@tabs/account/profile/profile.component';

export const routes: Routes = [
  {
    path: '',
    component: AccountPage,
  },
  {
    path: 'profile',
    component: ProfileComponent,
  },
];
