import { Provider } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { CityAutocompleteComponent } from './city-autocomplete.component';

describe('CityAutocompleteComponent', () => {
  let component: CityAutocompleteComponent;

  beforeEach(() => {
    const providers: Provider[] = [{ provide: ModalController, useValue: MockService(ModalController) }];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new CityAutocompleteComponent(MockService(ModalController));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
