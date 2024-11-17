import { Provider } from '@angular/core';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { ContactInformationComponent } from './contact-information.component';

describe('ContactInformationComponent', () => {
  let component: ContactInformationComponent;

  beforeEach(() => {
    const providers: Provider[] = [];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new ContactInformationComponent();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
