import { LoadingController, NavController } from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth/auth.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { LoggerService } from '@core/logger/logger.service';
import { ForgotPasswordComponent } from './forgot-password.component';

describe('ForgotPasswordComponent', () => {
  let component: ForgotPasswordComponent;

  beforeEach(() => {
    component = new ForgotPasswordComponent(
      jasmine.createSpyObj<NavController>(['navigateForward']),
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<AuthService>(['forgotPassword']),
      jasmine.createSpyObj<StorageService>(['set']),
      jasmine.createSpyObj<LoggerService>(['httpFatal'])
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
