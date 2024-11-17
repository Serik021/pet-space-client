import { Provider } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
import { CreateProfileComponent } from './create-profile.component';

describe('CreateProfileComponent', () => {
  let component: CreateProfileComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: Router, useValue: MockService(Router) },
      { provide: LoadingController, useValue: MockService(LoadingController) },
      { provide: UserService, useValue: MockService(UserService) },
      { provide: NavController, useValue: MockService(NavController) },
      { provide: LoggerService, useValue: MockService(LoggerService) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new CreateProfileComponent(
        MockService(Router),
        MockService(LoadingController),
        MockService(UserService),
        MockService(NavController),
        MockService(LoggerService)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
