import { LoadingController, NavController } from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { ModalService } from '@auth/services/modal.service';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  let component: RegisterPage;

  beforeEach(() => {
    component = new RegisterPage(
      jasmine.createSpyObj<AuthService>(['register']),
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<LoggerService>(['httpFatal']),
      jasmine.createSpyObj<NavController>(['navigateForward', 'navigateBack']),
      jasmine.createSpyObj<StorageService>(['set']),
      jasmine.createSpyObj<ModalService>(['error'])
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
