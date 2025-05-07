import { Provider } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { StepperComponent } from './stepper.component';

describe('StepperComponent', () => {
  let component: StepperComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: NavController, useValue: jasmine.createSpyObj<NavController>(['navigateForward']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new StepperComponent(jasmine.createSpyObj<NavController>(['navigateForward']));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
