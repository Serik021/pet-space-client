import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { CountryListModalComponent } from './country-list-modal.component';

describe('CountryListModalComponent', () => {
  let component: CountryListModalComponent;

  beforeEach(() => {
    const context = mockInjectionContext([]);

    context(() => {
      component = new CountryListModalComponent();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
