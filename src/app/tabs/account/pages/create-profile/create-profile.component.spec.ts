import { Provider } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
import { CreateProfileComponent } from './create-profile.component';

describe('CreateProfileComponent', () => {
  let component: CreateProfileComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: Router, useValue: jasmine.createSpyObj<Router>(['getCurrentNavigation']) },
      { provide: LoadingController, useValue: jasmine.createSpyObj<LoadingController>(['create']) },
      { provide: UserService, useValue: jasmine.createSpyObj<UserService>(['updateUserProfile']) },
      { provide: NavController, useValue: jasmine.createSpyObj<NavController>(['navigateRoot']) },
      { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['httpFatal']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new CreateProfileComponent(
        jasmine.createSpyObj<Router>(['getCurrentNavigation']),
        jasmine.createSpyObj<LoadingController>(['create']),
        jasmine.createSpyObj<UserService>(['updateUserProfile']),
        jasmine.createSpyObj<NavController>(['navigateRoot']),
        jasmine.createSpyObj<LoggerService>(['httpFatal'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
