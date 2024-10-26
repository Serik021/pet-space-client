import { Provider } from '@angular/core';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { StorageService } from '@auth/services/storage/storage.service';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { ModalService } from '@auth/services/modal.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { ForgotPasswordVerificationComponent } from './forgot-password-verification.component';

describe('ForgotPasswordVerificationComponent', () => {
  let component: ForgotPasswordVerificationComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: NavController, useValue: MockService(NavController) },
      { provide: LoadingController, useValue: MockService(LoadingController) },
      { provide: StorageService, useValue: MockService(StorageService) },
      { provide: AuthService, useValue: MockService(AuthService) },
      { provide: LoggerService, useValue: MockService(LoggerService) },
      { provide: ModalService, useValue: MockService(ModalService) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new ForgotPasswordVerificationComponent(
        MockService(NavController),
        MockService(LoadingController),
        MockService(StorageService),
        MockService(AuthService),
        MockService(LoggerService),
        MockService(ModalService)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
