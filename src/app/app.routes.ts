import { Routes } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { AuthMapper } from '@auth/auth.mapper';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then(m => m.routes),
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.routes),
    providers: [
      {
        provide: AuthService,
        useClass: AuthService,
      },
      {
        provide: AuthMapper,
        useClass: AuthMapper,
      },
    ],
  },
];
