import { ChangeDetectionStrategy, Component, forwardRef, viewChild } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { VALIDATION_MESSAGES } from '@auth/shared/validation-messages';
import { BaseInputComponent } from '@shared/ui-components/base-input.component';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-toggle-password',
  templateUrl: './toggle-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TogglePasswordComponent),
      multi: true,
    },
  ],
  imports: [InputComponent, ReactiveFormsModule, SvgIconComponent, FormsModule],
})
export class TogglePasswordComponent extends BaseInputComponent {
  public showPassword = false;
  private inputComponent = viewChild.required(InputComponent);
  protected readonly validationMessages = VALIDATION_MESSAGES;

  public toggleShow(): void {
    this.showPassword = !this.showPassword;
    this.inputComponent().inputType.set(this.showPassword ? 'text' : 'password');
  }
}
