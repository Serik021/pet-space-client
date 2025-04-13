import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { CountryAutocompleteComponent } from './country-autocomplete.component';

describe('CountryAutocompleteComponent', () => {
  let component: CountryAutocompleteComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: ModalController, useValue: jasmine.createSpyObj<ModalController>(['dismiss']) },
    ];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new CountryAutocompleteComponent(jasmine.createSpyObj<ModalController>(['dismiss']));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
