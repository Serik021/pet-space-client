import { Routes } from '@angular/router';
import { AccountPage } from '@tabs/account/account.page';
import { ProfileComponent } from '@tabs/account/pages/profile/profile.component';
import { CreateProfileComponent } from '@tabs/account/pages/create-profile/create-profile.component';
import { CreateProfileGuard } from '@core/guards/create-profile.guard';
import { SafeLeaveGuard } from '@core/guards/safe-leave.guard';

export const routes: Routes = [
  {
    path: '',
    component: AccountPage,
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canDeactivate: [SafeLeaveGuard],
  },
  {
    path: 'create-profile',
    component: CreateProfileComponent,
    canActivate: [CreateProfileGuard],
  },
];
