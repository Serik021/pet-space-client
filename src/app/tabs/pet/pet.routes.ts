import { Routes } from '@angular/router';
import { PetPage } from '@tabs/pet/pet.page';
import { CreatePetProfileComponent } from '@tabs/pet/pages/create-pet-profile/create-pet-profile.component';
import { PetProfileComponent } from '@tabs/pet/pages/pet-profile/pet-profile.component';
import { SafeLeaveGuard } from '@core/guards/safe-leave.guard';

export const routes: Routes = [
  {
    path: '',
    component: PetPage,
  },
  {
    path: 'create-profile',
    component: CreatePetProfileComponent,
    canDeactivate: [SafeLeaveGuard],
  },
  {
    path: 'pet-profile/:id',
    component: PetProfileComponent,
    canDeactivate: [SafeLeaveGuard],
  },
];
