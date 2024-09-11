import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { LoadingController, ToastController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  let component: RegisterPage;

  beforeEach(() => {
    component = new RegisterPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(Router),
      MockService(ToastController),
      MockService(FormBuilder)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
