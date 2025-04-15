import { waitForAsync } from '@angular/core/testing';
import { ElementRef, Injector } from '@angular/core';
import { FormGroup, FormGroupDirective } from '@angular/forms';
import { FORM_ERRORS } from '@shared/form/default-errors';
import { LoggerService } from '@core/logger/logger.service';
import { mockElementRef } from '@shared/helpers/testing-utils';
import { ValidationErrorComponent } from './validation-error.component';

describe('ValidationErrorComponent', () => {
  let component: ValidationErrorComponent;

  beforeEach(waitForAsync(() => {
    component = Injector.create({
      providers: [
        { provide: ValidationErrorComponent },
        { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['error']) },
        {
          provide: ElementRef,
          useValue: jasmine.createSpyObj<ElementRef>([], {
            nativeElement: mockElementRef({ querySelector: jasmine.createSpy() }),
          }),
        },
        {
          provide: FormGroupDirective,
          useValue: jasmine.createSpyObj<FormGroupDirective>([], {
            form: { get: jasmine.createSpy() } as unknown as FormGroup,
          }),
        },
        { provide: FORM_ERRORS, useValue: FORM_ERRORS },
      ],
    }).get(ValidationErrorComponent);
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
