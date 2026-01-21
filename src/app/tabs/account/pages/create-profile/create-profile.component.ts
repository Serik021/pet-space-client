import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, viewChild, inject, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IonContent, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize, iif, Observable, of, Subscription, switchMap } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StepperComponent } from '@shared/ui-components/stepper/stepper.component';
import { StepComponent } from '@shared/ui-components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';
import { PhotoComponent } from '@shared/ui-components/photo/photo.component';
import { FormUtils } from '@shared/form/form-utils';
import { ContactInformationControls, PhotoControls } from '@tabs/account/pages/create-profile/account-controls';
import { UserService } from '@core/services/user/user.service';
import { Image } from '@shared/directives/upload-image.directive';
import { BackButtonComponent } from '@shared/ui-components/back-button/back-button.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/account/validation-messages/account-information-form';
import { CountryAutocompleteComponent } from '@tabs/account/pages/shared/country-autocomplete/country-autocomplete.component';
import { Country } from '@tabs/account/models/country';
import { CityAutocompleteComponent } from '@tabs/account/pages/shared/city-autocomplete/city-autocomplete.component';
import { City } from '@tabs/account/models/city';
import { PlacesService } from '@tabs/account/services/places/places.service';
import { ModalService } from '@core/services/modal.service';
import { DateOfBirthComponent, parseAsUTC } from '@shared/components/date-of-birth/date-of-birth.component';
import { format } from 'date-fns-tz';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';

@Component({
  selector: 'app-create-profile',
  templateUrl: './create-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StepperComponent,
    StepComponent,
    TranslateModule,
    PhotoComponent,
    ReactiveFormsModule,
    BackButtonComponent,
    IonContent,
    ButtonComponent,
    InputComponent,
    SvgIconComponent,
    ValidationErrorDirective,
  ],
})
export class CreateProfileComponent implements OnInit, OnDestroy {
  private loadingController = inject(LoadingController);
  private userService = inject(UserService);
  private navController = inject(NavController);
  private modalService = inject(ModalService);
  private placesService = inject(PlacesService);

  public stepper = viewChild(StepperComponent);
  public photoForm!: FormGroup<PhotoControls>;
  public contactInformationForm!: FormGroup<ContactInformationControls>;
  public imageLoading = signal(true);
  private subscription = new Subscription();
  public readonly validationMessages = VALIDATION_MESSAGES;

  public ngOnInit(): void {
    this.buildForm();
    this.fetchProfileImageIfExist();
  }

  private buildForm(): void {
    this.photoForm = FormUtils.buildForm(PhotoControls);
    this.contactInformationForm = FormUtils.buildForm(ContactInformationControls);
  }

  public nextStep(formGroup: FormGroup): void {
    FormUtils.validateForm(formGroup);

    if (!formGroup.valid) {
      return;
    }

    this.stepper()?.nextStep();
  }

  private getProfilePhoto(): void {
    this.subscription.add(
      this.userService
        .getProfileImage()
        .pipe(
          filter(Boolean),
          finalize(() => this.imageLoading.set(false))
        )
        .subscribe({
          next: (profileImage: string) => {
            this.photoForm.patchValue({
              profileImage,
            });
          },
        })
    );
  }

  private fetchProfileImageIfExist(): void {
    this.subscription.add(
      this.userService.user$
        .pipe(switchMap(user => iif(() => !!user, of(user), this.userService.getUserProfile())))
        .subscribe({
          next: user => {
            user?.imageId ? this.getProfilePhoto() : this.imageLoading.set(false);
          },
        })
    );
  }

  public async createProfile(): Promise<void> {
    FormUtils.validateForm(this.contactInformationForm);

    if (!this.contactInformationForm.valid) {
      return;
    }

    const userPayload = {
      ...this.contactInformationForm.getRawValue(),
      dateOfBirth: this.contactInformationForm.value.dateOfBirth
        ? parseAsUTC(this.contactInformationForm.value.dateOfBirth)
        : undefined,
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.userService
        .updateUserProfile(userPayload)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.navController.navigateRoot('/pet');
          },
        })
    );
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.userService
        .uploadProfileImage(image.formData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.photoForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  public async openCountryAutocomplete(): Promise<void> {
    const country = await this.modalService.openAndWait<CountryAutocompleteComponent, Country>({
      component: CountryAutocompleteComponent,
      componentProps: { handler: this.searchCountry.bind(this) },
    });

    if (country) {
      this.contactInformationForm.patchValue({
        address: {
          country: country.name,
          countryId: country.id,
          city: null!,
          cityId: null!,
          cityFullName: null!,
        },
      });
    }
  }

  public async openCityAutocomplete(): Promise<void> {
    const city = await this.modalService.openAndWait<CityAutocompleteComponent, City>({
      component: CityAutocompleteComponent,
      componentProps: { handler: this.searchCity.bind(this) },
    });

    if (city) {
      this.contactInformationForm.patchValue({
        address: {
          city: city.name,
          cityId: city.id,
          cityFullName: city.fullName,
        },
      });
    }
  }

  public searchCountry(term: string): Observable<Country[]> {
    return this.placesService.getCountries({ term });
  }

  public searchCity(term: string): Observable<City[]> {
    return this.placesService.getCities({
      term,
      countryId: this.contactInformationForm.controls.address.value.countryId!,
    });
  }

  public async openDateOfBirthSelector(): Promise<void> {
    const dateOfBirth = await this.modalService.openAndWait<DateOfBirthComponent, Date>({
      component: DateOfBirthComponent,
      componentProps: {
        initialDate: this.contactInformationForm.value.dateOfBirth,
      },
    });

    if (dateOfBirth instanceof Date) {
      this.contactInformationForm.patchValue({
        dateOfBirth: format(dateOfBirth, DATE_INPUT_FORMAT),
      });
    }
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
