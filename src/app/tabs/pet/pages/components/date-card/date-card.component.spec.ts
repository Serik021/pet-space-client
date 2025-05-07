import { ChangeDetectorRef, Provider } from '@angular/core';
import { AbstractControl, ControlContainer } from '@angular/forms';
import { I18nService } from '@core/i18n/i18n.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { mockSignal } from '@shared/helpers/testing-utils';
import { LocaleCode } from '@shared/enums/locale-code';
import { DateCardComponent } from './date-card.component';

describe('DatetimeComponent', () => {
  let component: DateCardComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      {
        provide: I18nService,
        useValue: jasmine.createSpyObj<I18nService>([], { localCode: mockSignal(LocaleCode.EN) }),
      },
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
      component = new DateCardComponent(
        jasmine.createSpyObj<I18nService>([], { localCode: mockSignal(LocaleCode.EN) }),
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
