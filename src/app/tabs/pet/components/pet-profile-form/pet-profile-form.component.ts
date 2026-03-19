import { ChangeDetectionStrategy, Component, inject, input, effect, output } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { format } from 'date-fns';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslatePipe } from '@ngx-translate/core';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { PhotoComponent } from '@shared/ui-components/photo/photo.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/create-pet-profile/pet-create-profile-form';
import { PetInformationControls } from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { DateOfBirthComponent } from '@shared/components/date-of-birth/date-of-birth.component';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';
import { BreedComponent } from '@tabs/pet/pages/create-pet-profile/components/breed/breed.component';
import { GenderComponent } from '@tabs/pet/pages/create-pet-profile/components/gender/gender.component';
import { PetGender } from '@tabs/pet/models/pet/pet.model';
import { PetTypes, PetWeightMapper } from '@tabs/pet/models/pet/pet-types';
import { WeightPickerComponent } from '@tabs/pet/pages/create-pet-profile/components/weight-picker/weight-picker.component';
import { ModalService } from '@core/services/modal.service';
import { Image } from '@shared/directives/upload-image.directive';
import { PetService } from '@tabs/pet/services/pet/pet.service';

@Component({
  selector: 'app-pet-profile-form',
  templateUrl: './pet-profile-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    InputComponent,
    PhotoComponent,
    ReactiveFormsModule,
    SvgIconComponent,
    TranslatePipe,
    ValidationErrorDirective,
  ],
})
export class PetProfileFormComponent {
  private modalService = inject(ModalService);
  private petService = inject(PetService);

  public petInformationForm = input.required<FormGroup<PetInformationControls>>();
  public petType = input.required<PetTypes>();
  public imageChange = output<Image>();

  public readonly validationMessages = VALIDATION_MESSAGES;
  public breeds$!: Observable<string[]>;
  public genders$!: Observable<string[]>;

  constructor() {
    effect(() => {
      this.breeds$ = this.petService.getBreeds(this.petType());
      this.genders$ = this.petService.getGenders(this.petType());
    });
  }

  public petImageChange(image: Image): void {
    this.imageChange.emit(image);
  }

  public async openDateOfBirthSelector(): Promise<void> {
    const dateOfBirth = await this.modalService.openAndWait<DateOfBirthComponent, Date>({
      id: 'date-of-birth-modal',
      component: DateOfBirthComponent,
      componentProps: {
        initialDate: this.petInformationForm().value.dateOfBirth,
      },
    });

    if (dateOfBirth instanceof Date) {
      this.petInformationForm().patchValue({
        dateOfBirth: format(dateOfBirth, DATE_INPUT_FORMAT),
      });
    }
  }

  public async openBreedSelector(): Promise<void> {
    const breed = await this.modalService.openAndWait<BreedComponent, string>({
      component: BreedComponent,
      componentProps: {
        initialBreed: this.petInformationForm().value.breed,
        breeds$: this.breeds$,
      },
    });

    if (breed) {
      this.petInformationForm().patchValue({
        breed,
      });
    }
  }

  public async openGenderSelector(): Promise<void> {
    const gender = await this.modalService.openAndWait<GenderComponent, PetGender>({
      id: 'gender-selector-modal',
      component: GenderComponent,
      componentProps: {
        initialGender: this.petInformationForm().value.gender,
        genders$: this.genders$,
      },
    });

    if (gender) {
      this.petInformationForm().patchValue({
        gender,
      });
    }
  }

  public async openWeightPicker(): Promise<void> {
    const petWeightConfig = PetWeightMapper.get(this.petType());

    const weight = await this.modalService.openAndWait<WeightPickerComponent, number>({
      id: 'weight-picker-modal',
      component: WeightPickerComponent,
      componentProps: {
        initialWeight: this.petInformationForm().value.weightInKg ?? 0,
        minWeight: 0,
        maxWeight: petWeightConfig?.maxWeight,
        step: petWeightConfig?.step,
      },
    });

    if (weight || weight === 0) {
      this.petInformationForm().patchValue({
        weightInKg: weight,
      });
    }
  }
}
