import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { StorageService } from '@auth/services/storage/storage.service';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { ModalService } from '@auth/services/modal.service';
import { ForgotPasswordVerificationComponent } from './forgot-password-verification.component';

describe('ForgotPasswordVerificationComponent', () => {
  let component: ForgotPasswordVerificationComponent;

  beforeEach(() => {
    component = new ForgotPasswordVerificationComponent(
      MockService(NavController),
      MockService(LoadingController),
      MockService(StorageService),
      MockService(AuthService),
      MockService(LoggerService),
      MockService(ModalService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
