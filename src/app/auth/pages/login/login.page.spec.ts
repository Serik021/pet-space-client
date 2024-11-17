import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;

  beforeEach(() => {
    component = new LoginPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(NavController),
      MockService(LoggerService),
      MockService(StorageService),
      MockService(UserService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
