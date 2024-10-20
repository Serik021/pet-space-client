import { LoadingController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { AccountPage } from './account.page';

describe('AccountPage', () => {
  let component: AccountPage;

  beforeEach(async () => {
    component = new AccountPage(MockService(AuthService), MockService(LoadingController), MockService(LoggerService));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
