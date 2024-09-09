import { LoginPage } from './login.page';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { LoadingController } from '@ionic/angular/standalone';
import { Router } from '@angular/router';

describe('LoginPage', () => {
  let component: LoginPage;

  beforeEach(() => {
    component = new LoginPage(MockService(AuthService), MockService(LoadingController), MockService(Router));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
