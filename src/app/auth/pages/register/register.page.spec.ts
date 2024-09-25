import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { LoadingController, NavController, ToastController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  let component: RegisterPage;

  beforeEach(() => {
    component = new RegisterPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(Router),
      MockService(ToastController),
      MockService(FormBuilder),
      MockService(LoggerService),
      MockService(NavController)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
