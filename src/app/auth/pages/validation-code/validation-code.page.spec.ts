import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { ModalService } from '@auth/services/modal.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { ValidationCodePage } from './validation-code.page';

describe('ValidationCodePage', () => {
  let component: ValidationCodePage;

  beforeEach(() => {
    component = new ValidationCodePage(
      MockService(LoadingController),
      MockService(NavController),
      MockService(StorageService),
      MockService(ModalService),
      MockService(AuthService),
      MockService(LoggerService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
