import { Provider } from '@angular/core';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';

describe('TogglePasswordComponent', () => {
  let component: TogglePasswordComponent;

  beforeEach(() => {
    const providers: Provider[] = [];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new TogglePasswordComponent();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
