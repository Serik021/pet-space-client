import { Provider } from '@angular/core';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { StepComponent } from './step.component';

describe('StepComponent', () => {
  let component: StepComponent;

  beforeEach(() => {
    const providers: Provider[] = [];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new StepComponent();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
