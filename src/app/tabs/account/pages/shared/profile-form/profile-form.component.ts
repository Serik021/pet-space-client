import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslatePipe } from '@ngx-translate/core';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/account/validation-messages/account-information-form';
import { AccountControls } from '@tabs/account/pages/create-profile/account-controls';
import { DateOfBirthComponent } from '@shared/components/date-of-birth/date-of-birth.component';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';
import { ModalService } from '@core/services/modal.service';
import { format } from 'date-fns-tz';
import { CityAutocompleteComponent } from '@tabs/account/pages/shared/city-autocomplete/city-autocomplete.component';
import { City } from '@tabs/account/models/city';
import { CountryAutocompleteComponent } from '@tabs/account/pages/shared/country-autocomplete/country-autocomplete.component';
import { Country } from '@tabs/account/models/country';
import { PlacesService } from '@tabs/account/services/places/places.service';

@Component({
  selector: 'app-profile-form',
  templateUrl: './profile-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    InputComponent,
    ReactiveFormsModule,
    SvgIconComponent,
    TranslatePipe,
    ValidationErrorDirective,
  ],
})
export class ProfileFormComponent {
  private modalService = inject(ModalService);
  private placesService = inject(PlacesService);

  public profileInformationForm = input.required<FormGroup<AccountControls>>();

  protected readonly validationMessages = VALIDATION_MESSAGES;

  public async openDateOfBirthSelector(): Promise<void> {
    if (this.profileInformationForm().controls.dateOfBirth.disabled) {
      return;
    }

    const dateOfBirth = await this.modalService.openAndWait<DateOfBirthComponent, Date>({
      id: 'date-of-birth-modal',
      component: DateOfBirthComponent,
      componentProps: {
        initialDate: this.profileInformationForm().value.dateOfBirth,
      },
    });

    if (dateOfBirth instanceof Date) {
      this.profileInformationForm().patchValue({
        dateOfBirth: format(dateOfBirth, DATE_INPUT_FORMAT),
      });
    }
  }

  private searchCountry(term: string): Observable<Country[]> {
    return this.placesService.getCountries({ term });
  }

  public async openCountryAutocomplete(): Promise<void> {
    if (this.profileInformationForm().controls.address.disabled) {
      return;
    }

    const country = await this.modalService.openAndWait<CountryAutocompleteComponent, Country>({
      component: CountryAutocompleteComponent,
      componentProps: { handler: this.searchCountry.bind(this) },
    });

    if (country) {
      this.profileInformationForm().patchValue({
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

  private searchCity(term: string): Observable<City[]> {
    return this.placesService.getCities({
      term,
      countryId: this.profileInformationForm().controls.address.value.countryId!,
    });
  }

  public async openCityAutocomplete(): Promise<void> {
    if (this.profileInformationForm().controls.address.disabled) {
      return;
    }

    const city = await this.modalService.openAndWait<CityAutocompleteComponent, City>({
      component: CityAutocompleteComponent,
      componentProps: { handler: this.searchCity.bind(this) },
    });

    if (city) {
      this.profileInformationForm().patchValue({
        address: {
          city: city.name,
          cityId: city.id,
          cityFullName: city.fullName,
        },
      });
    }
  }
}
