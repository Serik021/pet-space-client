import { Routes } from '@angular/router';
import { PetPage } from '@tabs/pet/pet.page';
import { CreatePetProfileComponent } from '@tabs/pet/pages/create-pet-profile/create-pet-profile.component';
import { PetProfileComponent } from '@tabs/pet/pages/pet-profile/pet-profile.component';

export const routes: Routes = [
  {
    path: '',
    component: PetPage,
  },
  {
    path: 'create-profile',
    component: CreatePetProfileComponent,
  },
  {
    path: 'pet-profile/:id',
    component: PetProfileComponent,
  },
];
