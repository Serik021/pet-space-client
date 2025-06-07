import { Directive, ElementRef, Renderer2, OnInit, inject } from '@angular/core';
import { NgControl, ValidatorFn } from '@angular/forms';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'ion-select',
})
export class IonSelectValidationDirective implements OnInit {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  private ngControl = inject(NgControl, { optional: true, self: true });

  private originalValidators: ValidatorFn | ValidatorFn[] | null = null;

  public ngOnInit(): void {
    if (!this.ngControl) {
      return;
    }

    this.renderer.listen(this.el.nativeElement, 'ionFocus', () => {
      this.onSelectOpen();
    });

    this.renderer.listen(this.el.nativeElement, 'ionChange', () => {
      this.onSelectClose();
    });

    this.renderer.listen(this.el.nativeElement, 'ionCancel', () => {
      this.onSelectClose();
    });
  }

  private onSelectOpen(): void {
    if (!this.ngControl || !this.ngControl.control || this.ngControl.touched) {
      return;
    }

    this.originalValidators = this.ngControl.control.validator;

    this.ngControl.control.clearValidators();
    this.ngControl.control.updateValueAndValidity();

    this.ngControl.control.markAsUntouched();
  }

  private onSelectClose(): void {
    if (!this.ngControl || !this.ngControl.control) {
      return;
    }

    if (this.originalValidators) {
      this.ngControl.control.setValidators(this.originalValidators);
      this.originalValidators = null;
    }

    this.ngControl.control.updateValueAndValidity();
    this.ngControl.control.markAsTouched();
  }
}
