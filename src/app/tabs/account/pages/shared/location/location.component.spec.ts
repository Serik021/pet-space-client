import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { PlacesService } from '@tabs/account/services/places/places.service';
import { LoggerService } from '@core/logger/logger.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { LocationComponent } from './location.component';

describe('LocationComponent', () => {
  let component: LocationComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: ModalController, useValue: MockService(ModalController) },
      { provide: PlacesService, useValue: MockService(PlacesService) },
      { provide: LoggerService, useValue: MockService(LoggerService) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new LocationComponent(
        MockService(ModalController),
        MockService(PlacesService),
        MockService(LoggerService)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
