import { Routes } from '@angular/router';
import { PetPage } from '@tabs/pet/pet.page';
import { CreatePetProfileComponent } from '@tabs/pet/pages/create-pet-profile/create-pet-profile.component';
import { PetProfileComponent } from '@tabs/pet/pages/pet-profile/pet-profile.component';
import { SafeLeaveGuard } from '@core/guards/safe-leave.guard';
import { CreatePetSuccessComponent } from '@tabs/pet/pages/create-pet-profile/create-pet-success/create-pet-success.component';
import { EditPetProfileComponent } from '@tabs/pet/pages/pet-profile/edit-pet-profile/edit-pet-profile.component';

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
    path: 'create-profile/success',
    component: CreatePetSuccessComponent,
  },
  {
    path: 'pet-profile/:id',
    component: PetProfileComponent,
  },
  {
    path: 'pet-profile/:id/edit',
    component: EditPetProfileComponent,
    canDeactivate: [SafeLeaveGuard],
  },
  {
    path: 'pet-profile/:id/medical-events',
    loadComponent: () =>
      import('./pages/pet-profile/medical-events/medical-events.component').then(c => c.MedicalEventsComponent),
  },
  {
    path: 'pet-profile/:id/medical-events/create',
    loadComponent: () =>
      import('./pages/pet-profile/create-medical-event/create-medical-event.component').then(
        c => c.CreateMedicalEventComponent
      ),
  },
  {
    path: 'pet-profile/:id/medical-events/:eventId/create-notification',
    loadComponent: () =>
      import('./pages/pet-profile/create-medical-event-notification/create-medical-event-notification.component').then(
        c => c.CreateMedicalEventNotificationComponent
      ),
  },
];
