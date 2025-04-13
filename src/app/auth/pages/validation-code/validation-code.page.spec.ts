import { Provider } from '@angular/core';
import { LoadingController, NavController } from '@ionic/angular/standalone';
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
      { provide: LoadingController, useValue: jasmine.createSpyObj<LoadingController>(['create']) },
      { provide: NavController, useValue: jasmine.createSpyObj<NavController>(['navigateBack']) },
      { provide: StorageService, useValue: jasmine.createSpyObj<StorageService>(['get', 'remove']) },
      { provide: ModalService, useValue: jasmine.createSpyObj<ModalService>(['success']) },
      { provide: AuthService, useValue: jasmine.createSpyObj<AuthService>(['resendVerificationCode']) },
      { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['httpFatal']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new ValidationCodePage(
        jasmine.createSpyObj<LoadingController>(['create']),
        jasmine.createSpyObj<NavController>(['navigateBack']),
        jasmine.createSpyObj<StorageService>(['get', 'remove']),
        jasmine.createSpyObj<ModalService>(['success']),
        jasmine.createSpyObj<AuthService>(['resendVerificationCode']),
        jasmine.createSpyObj<LoggerService>(['httpFatal'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
