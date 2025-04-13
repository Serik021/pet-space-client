import { Provider } from '@angular/core';
import { LoadingController, NavController } from '@ionic/angular/standalone';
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
      { provide: NavController, useValue: jasmine.createSpyObj<NavController>(['navigateForward']) },
      { provide: LoadingController, useValue: jasmine.createSpyObj<LoadingController>(['create']) },
      { provide: StorageService, useValue: jasmine.createSpyObj<StorageService>(['set']) },
      { provide: AuthService, useValue: jasmine.createSpyObj<AuthService>(['resendVerificationCode']) },
      { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['httpFatal']) },
      { provide: ModalService, useValue: jasmine.createSpyObj<ModalService>(['success']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new ForgotPasswordVerificationComponent(
        jasmine.createSpyObj<NavController>(['navigateForward']),
        jasmine.createSpyObj<LoadingController>(['create']),
        jasmine.createSpyObj<StorageService>(['set']),
        jasmine.createSpyObj<AuthService>(['resendVerificationCode']),
        jasmine.createSpyObj<LoggerService>(['httpFatal']),
        jasmine.createSpyObj<ModalService>(['success'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
