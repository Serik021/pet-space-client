import { AbstractControl, ControlContainer } from '@angular/forms';
import { ChangeDetectorRef, Provider } from '@angular/core';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;

  beforeEach(() => {
    const providers: Provider[] = [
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
      component = new InputComponent(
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
