import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { IonSkeletonText, ModalController } from '@ionic/angular/standalone';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SvgIconComponent } from 'angular-svg-icon';
import { InputComponent } from '@shared/components/input/input.component';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/account-information-form';
import { TranslateModule } from '@ngx-translate/core';
import { CountryAutocompleteComponent } from '@tabs/account/pages/shared/country-autocomplete/country-autocomplete.component';
import { Country } from '@tabs/account/models/country';
import { CityAutocompleteComponent } from '@tabs/account/pages/shared/city-autocomplete/city-autocomplete.component';
import { City } from '@tabs/account/models/city';
import { PlacesService } from '@tabs/account/services/places/places.service';
import { LoggerService } from '@core/logger/logger.service';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.scss', '../../profile/profile-styles.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SvgIconComponent,
    InputComponent,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    ValidationErrorDirective,
    IonSkeletonText,
    NgTemplateOutlet,
  ],
})
export class LocationComponent {
  public formGroup = input.required<FormGroup>();
  public editMode = input<boolean>(false);
  public isLoading = input<boolean>(false);
  public readonly validationMessages = VALIDATION_MESSAGES;

  constructor(
    private modalController: ModalController,
    private placesService: PlacesService,
    private logger: LoggerService
  ) {}

  public async openCountryAutocomplete(): Promise<void> {
    const modal = await this.modalController.create({
      component: CountryAutocompleteComponent,
      componentProps: {
        handler: this.searchCountry.bind(this),
      },
      initialBreakpoint: 1,
      breakpoints: [0, 1],
    });

    await modal.present();

    const { data: country } = await modal.onWillDismiss<Country>();

    if (country) {
      this.formGroup().patchValue({
        address: {
          country: country.name,
          countryId: country.id,
          city: null,
          cityId: null,
          cityFullName: null,
        },
      });
    }
  }

  public async openCityAutocomplete(): Promise<void> {
    const modal = await this.modalController.create({
      component: CityAutocompleteComponent,
      componentProps: {
        handler: this.searchCity.bind(this),
      },
      initialBreakpoint: 1,
      breakpoints: [0, 1],
    });

    await modal.present();

    const { data: city } = await modal.onWillDismiss<City>();

    if (city) {
      this.formGroup().patchValue({ city });
      this.formGroup().patchValue({
        address: {
          city: city.name,
          cityId: city.id,
          cityFullName: city.fullName,
        },
      });
    }
  }

  public searchCountry(term: string): Observable<Country[]> {
    return this.placesService.getCountries({ term }).pipe(
      catchError(error => {
        this.logger.httpFatal('Search countries error: ', error);
        return throwError(() => error);
      })
    );
  }

  public searchCity(term: string): Observable<City[]> {
    return this.placesService.getCities({ term, countryId: this.formGroup().value.address.countryId }).pipe(
      catchError(error => {
        this.logger.httpFatal('Search cities error: ', error);
        return throwError(() => error);
      })
    );
  }
}
