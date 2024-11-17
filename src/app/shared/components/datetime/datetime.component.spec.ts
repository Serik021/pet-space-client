import { ChangeDetectorRef, Provider } from '@angular/core';
import { ControlContainer } from '@angular/forms';
import { MockService } from 'ng-mocks';
import { I18nService } from '@core/i18n/i18n.service';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { DatetimeComponent } from './datetime.component';

describe('DatetimeComponent', () => {
  let component: DatetimeComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: I18nService, useValue: MockService(I18nService) },
      { provide: ControlContainer, useValue: MockService(ControlContainer) },
      { provide: ChangeDetectorRef, useValue: MockService(ChangeDetectorRef) },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new DatetimeComponent(
        MockService(I18nService),
        MockService(ControlContainer),
        MockService(ChangeDetectorRef)
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
