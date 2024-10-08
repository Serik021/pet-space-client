import { FormBuilder } from '@angular/forms';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;

  beforeEach(() => {
    component = new LoginPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(NavController),
      MockService(FormBuilder),
      MockService(LoggerService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
