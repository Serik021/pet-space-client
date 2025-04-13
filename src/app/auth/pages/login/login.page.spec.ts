import { LoadingController, NavController } from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;

  beforeEach(() => {
    component = new LoginPage(
      jasmine.createSpyObj<AuthService>(['login']),
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<NavController>(['navigateRoot', 'navigateForward']),
      jasmine.createSpyObj<LoggerService>(['httpFatal']),
      jasmine.createSpyObj<StorageService>(['set']),
      jasmine.createSpyObj<UserService>(['getUserProfile'])
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
