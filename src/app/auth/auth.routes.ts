import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage),
  },
  {
    path: 'register/success',
    loadComponent: () =>
      import('./pages/success-registration/success-registration.component').then(c => c.SuccessRegistrationComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
  },
  {
    path: 'update-password-success',
    loadComponent: () =>
      import('@auth/pages/update-password-success/update-password-success.component').then(
        m => m.UpdatePasswordSuccessComponent
      ),
  },
];
