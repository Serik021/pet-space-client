import { waitForAsync } from '@angular/core/testing';
import { ElementRef, Injector } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MockService } from 'ng-mocks';
import { FORM_ERRORS } from '@shared/form/default-errors';
import { LoggerService } from '@core/logger/logger.service';
import { ValidationErrorComponent } from './validation-error.component';

describe('ValidationErrorComponent', () => {
  let component: ValidationErrorComponent;

  beforeEach(waitForAsync(() => {
    component = Injector.create({
      providers: [
        { provide: ValidationErrorComponent },
        { provide: LoggerService, useValue: MockService(LoggerService) },
        { provide: ElementRef, useValue: MockService(ElementRef) },
        { provide: FormGroupDirective, useValue: MockService(FormGroupDirective) },
        { provide: FORM_ERRORS, useValue: FORM_ERRORS },
      ],
    }).get(ValidationErrorComponent);
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
