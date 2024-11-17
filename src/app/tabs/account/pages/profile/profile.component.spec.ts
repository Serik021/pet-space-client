import { LoadingController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  let component: ProfileComponent;

  beforeEach(() => {
    component = new ProfileComponent(
      MockService(UserService),
      MockService(LoadingController),
      MockService(LoggerService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
