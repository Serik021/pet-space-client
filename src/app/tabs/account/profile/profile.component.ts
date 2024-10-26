import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import {
  IonBackButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline, createOutline } from 'ionicons/icons';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { PlacesService } from '@tabs/account/services/places.service';
import { Country } from '@tabs/account/models/country';
import { CountryAutocompleteComponent } from '@tabs/account/profile/country-autocomplete/country-autocomplete.component';
import { City } from '@tabs/account/models/city';
import { CityAutocompleteComponent } from '@tabs/account/profile/city-autocomplete/city-autocomplete.component';
import { FormUtils } from '@shared/form/form-utils';
import { emailPattern } from '@shared/helpers/regexp';
import { LoggerService } from '@core/logger/logger.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonBackButton,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslateModule,
    IonContent,
    SvgIconComponent,
    IonIcon,
    FormsModule,
    InputComponent,
    ReactiveFormsModule,
    ValidationErrorDirective,
    AsyncPipe,
  ],
})
export class ProfileComponent implements OnInit {
  public editMode = false;
  public accountInformationForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private placesService: PlacesService,
    private modalController: ModalController,
    private logger: LoggerService
  ) {
    addIcons({ createOutline, checkmarkOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.accountInformationForm = this.fb.group({
      name: ['Ester Howard', [Validators.required]],
      email: ['esther.howard@gmail.com', [Validators.required, Validators.pattern(emailPattern)]],
      country: this.fb.group({
        id: ['ChIJjw5wVMHZ0UAREED2iIQGAQA'],
        name: ['Ukraine', [Validators.required]],
        fullName: ['Ukraine'],
      }),
      city: this.fb.group({
        id: ['ChIJV5oQCXzdOkcR4ngjARfFI0I'],
        name: ['Lviv', [Validators.required]],
        fullName: ['Lviv, Lviv Oblast, Ukraine'],
      }),
    });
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
    return this.placesService.getCities({ term, countryId: this.accountInformationForm.value.country.id }).pipe(
      catchError(error => {
        this.logger.httpFatal('Search cities error: ', error);
        return throwError(() => error);
      })
    );
  }

  public enableEditMode(): void {
    this.editMode = true;
  }

  public save(): void {
    FormUtils.validateForm(this.accountInformationForm);

    if (!this.accountInformationForm.valid) {
      return;
    }

    this.editMode = false;
  }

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

    const { data: country } = await modal.onWillDismiss();

    if (country) {
      this.accountInformationForm.patchValue({ country, city: { id: null, name: null, fullName: null } });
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

    const { data: city } = await modal.onWillDismiss();

    if (city) {
      this.accountInformationForm.patchValue({ city });
    }
  }
}
