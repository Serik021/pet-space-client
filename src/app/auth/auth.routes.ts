import { Routes } from '@angular/router';
import { UserService } from '@tabs/account/services/user/user.service';
import { UserMapper } from '@tabs/account/services/user/user.mapper';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage),
    providers: [UserService, UserMapper],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage),
  },
  {
    path: 'validation-code',
    loadComponent: () => import('./pages/validation-code/validation-code.page').then(m => m.ValidationCodePage),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
  },
  {
    path: 'forgot-password-verification',
    loadComponent: () =>
      import('./pages/forgot-password-verification/forgot-password-verification.component').then(
        m => m.ForgotPasswordVerificationComponent
      ),
  },
  {
    path: 'new-password',
    loadComponent: () => import('./pages/new-password/new-password.component').then(m => m.NewPasswordComponent),
  },
];
