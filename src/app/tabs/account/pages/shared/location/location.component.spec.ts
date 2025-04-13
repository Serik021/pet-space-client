import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { PlacesService } from '@tabs/account/services/places/places.service';
import { LoggerService } from '@core/logger/logger.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { LocationComponent } from './location.component';

describe('LocationComponent', () => {
  let component: LocationComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: ModalController, useValue: jasmine.createSpyObj<ModalController>(['create']) },
      { provide: PlacesService, useValue: jasmine.createSpyObj<PlacesService>(['getCountries', 'getCities']) },
      { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['httpFatal']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new LocationComponent(
        jasmine.createSpyObj<ModalController>(['create']),
        jasmine.createSpyObj<PlacesService>(['getCountries', 'getCities']),
        jasmine.createSpyObj<LoggerService>(['httpFatal'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
