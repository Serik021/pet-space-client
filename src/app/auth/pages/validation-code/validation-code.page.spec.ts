import { Provider } from '@angular/core';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { ModalService } from '@auth/services/modal.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { ValidationCodePage } from './validation-code.page';

describe('ValidationCodePage', () => {
  let component: ValidationCodePage;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: LoadingController, useValue: MockService(LoadingController) },
      { provide: NavController, useValue: MockService(NavController) },
      { provide: StorageService, useValue: MockService(StorageService) },
      { provide: ModalService, useValue: MockService(ModalService) },
      { provide: AuthService, useValue: MockService(AuthService) },
      { provide: LoggerService, useValue: MockService(LoggerService) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new ValidationCodePage(
        MockService(LoadingController),
        MockService(NavController),
        MockService(StorageService),
        MockService(ModalService),
        MockService(AuthService),
        MockService(LoggerService)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
