import { Provider } from '@angular/core';
import { LoadingController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { MockService } from 'ng-mocks';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
import { PhotoComponent } from './photo.component';

describe('PhotoComponent', () => {
  let component: PhotoComponent;

  beforeEach(() => {
    const providers: Provider[] = [];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new PhotoComponent(
        MockService(UserService),
        MockService(LoggerService),
        MockService(LoadingController)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
