import { ControlContainer } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { MockService } from 'ng-mocks';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { PhoneInputComponent } from './phone-input.component';

describe('PhoneInputComponent', () => {
  let component: PhoneInputComponent;

  beforeEach(() => {
    const providers = [
      { provide: ControlContainer, useValue: MockService(ControlContainer) },
      { provide: ChangeDetectorRef, useValue: MockService(ChangeDetectorRef) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new PhoneInputComponent(MockService(ControlContainer), MockService(ChangeDetectorRef));
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
