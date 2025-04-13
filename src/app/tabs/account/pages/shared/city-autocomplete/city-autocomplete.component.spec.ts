import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { CityAutocompleteComponent } from './city-autocomplete.component';

describe('CityAutocompleteComponent', () => {
  let component: CityAutocompleteComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: ModalController, useValue: jasmine.createSpyObj<ModalController>(['dismiss']) },
    ];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new CityAutocompleteComponent(jasmine.createSpyObj<ModalController>(['dismiss']));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
