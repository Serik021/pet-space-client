import { FormBuilder } from '@angular/forms';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { ModalService } from '@auth/services/modal.service';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  let component: RegisterPage;

  beforeEach(() => {
    component = new RegisterPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(FormBuilder),
      MockService(LoggerService),
      MockService(NavController),
      MockService(StorageService),
      MockService(ModalService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
