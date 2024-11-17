import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { CountryAutocompleteComponent } from './country-autocomplete.component';

describe('CountryAutocompleteComponent', () => {
  let component: CountryAutocompleteComponent;

  beforeEach(() => {
    const providers: Provider[] = [{ provide: ModalController, useValue: MockService(ModalController) }];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new CountryAutocompleteComponent(MockService(ModalController));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
