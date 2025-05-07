import { Routes } from '@angular/router';
import { PetPage } from '@tabs/pet/pet.page';
import { CreatePetProfileComponent } from '@tabs/pet/pages/create-pet-profile/create-pet-profile.component';

export const routes: Routes = [
  {
    path: '',
    component: PetPage,
  },
  {
    path: 'create-profile',
    component: CreatePetProfileComponent,
  },
];
