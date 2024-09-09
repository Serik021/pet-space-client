import { RegisterPage } from './register.page';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { LoadingController } from '@ionic/angular/standalone';
import { Router } from '@angular/router';

describe('RegisterPage', () => {
  let component: RegisterPage;

  beforeEach(() => {
    component = new RegisterPage(MockService(AuthService), MockService(LoadingController), MockService(Router));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
