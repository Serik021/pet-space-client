import { FormBuilder } from '@angular/forms';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth/auth.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { LoggerService } from '@core/logger/logger.service';
import { ForgotPasswordComponent } from './forgot-password.component';

describe('ForgotPasswordComponent', () => {
  let component: ForgotPasswordComponent;

  beforeEach(() => {
    component = new ForgotPasswordComponent(
      MockService(FormBuilder),
      MockService(NavController),
      MockService(LoadingController),
      MockService(AuthService),
      MockService(StorageService),
      MockService(LoggerService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
