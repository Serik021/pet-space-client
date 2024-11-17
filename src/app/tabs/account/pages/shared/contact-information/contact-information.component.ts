import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { IonSkeletonText } from '@ionic/angular/standalone';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/account-information-form';
import { DatetimeComponent } from '@shared/components/datetime/datetime.component';
import { InputComponent } from '@shared/components/input/input.component';
import { IsoDatePipe } from '@shared/pipes/iso-date.pipe';
import { PhoneInputComponent } from '@shared/components/phone-input/phone-input.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { MaskitoDirective } from '@maskito/angular';

@Component({
  selector: 'app-contact-information',
  templateUrl: './contact-information.component.html',
  styleUrls: ['./contact-information.component.scss', '../../profile/profile-styles.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatetimeComponent,
    InputComponent,
    IsoDatePipe,
    PhoneInputComponent,
    ReactiveFormsModule,
    SvgIconComponent,
    TranslateModule,
    ValidationErrorDirective,
    MaskitoDirective,
    IonSkeletonText,
    NgTemplateOutlet,
  ],
})
export class ContactInformationComponent {
  public formGroup = input.required<FormGroup>();
  public editMode = input<boolean>(false);
  public isLoading = input<boolean>(false);
  public readonly validationMessages = VALIDATION_MESSAGES;

  public setCountryCode(countryCode: string): void {
    this.formGroup().patchValue({ countryCode });
  }
}
