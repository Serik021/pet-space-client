import { ControlContainer } from '@angular/forms';
import { ChangeDetectorRef, Provider } from '@angular/core';
import { MockService } from 'ng-mocks';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;

  beforeEach(() => {
    const providers: Provider[] = [{ provide: ControlContainer, useValue: MockService(ControlContainer) }];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new InputComponent(MockService(ControlContainer), MockService(ChangeDetectorRef));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
