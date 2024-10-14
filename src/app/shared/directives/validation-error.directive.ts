import { ElementRef, OnInit, Directive, ViewContainerRef, input } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
import { ValidationErrorComponent } from '@shared/form/validation-error/validation-error.component';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[formControlName]',
  standalone: true,
})
export class ValidationErrorDirective implements OnInit {
  public formControlName = input.required<string>();
  public customErrors = input<ValidationErrors>();
  public useHostContainer = input<boolean>(false);

  constructor(
    private elementRef: ElementRef,
    private vcr: ViewContainerRef
  ) {}

  public ngOnInit(): void {
    this.appendValidationErrorComponent();
  }

  private appendValidationErrorComponent(): void {
    const componentRef = this.vcr.createComponent(ValidationErrorComponent);

    componentRef.instance.controlName = this.formControlName;
    componentRef.instance.customErrors = this.customErrors;

    if (!this.useHostContainer()) {
      const validationErrorElement = componentRef.location.nativeElement;
      const hostElement = this.elementRef.nativeElement;
      hostElement.appendChild(validationErrorElement);
    }
  }
}
