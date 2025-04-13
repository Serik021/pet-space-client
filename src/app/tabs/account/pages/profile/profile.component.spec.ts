import { LoadingController } from '@ionic/angular/standalone';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  let component: ProfileComponent;

  beforeEach(() => {
    component = new ProfileComponent(
      jasmine.createSpyObj<UserService>(['getProfileImage', 'getUserProfile', 'updateUserProfile']),
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<LoggerService>(['httpFatal'])
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
