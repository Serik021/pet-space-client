import { AbstractControl, ControlContainer } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { PhoneInputComponent } from './phone-input.component';

describe('PhoneInputComponent', () => {
  let component: PhoneInputComponent;

  beforeEach(() => {
    const providers = [
      {
        provide: ControlContainer,
        useValue: jasmine.createSpyObj<ControlContainer>([], {
          control: { get: jasmine.createSpy() } as unknown as AbstractControl,
        }),
      },
      { provide: ChangeDetectorRef, useValue: jasmine.createSpyObj<ChangeDetectorRef>(['markForCheck']) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new PhoneInputComponent(
        jasmine.createSpyObj<ControlContainer>([], {
          control: { get: jasmine.createSpy() } as unknown as AbstractControl,
        }),
        jasmine.createSpyObj<ChangeDetectorRef>(['markForCheck'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
