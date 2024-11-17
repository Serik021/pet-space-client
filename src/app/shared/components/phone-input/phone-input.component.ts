import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  forwardRef,
  input,
  OnInit,
  Optional,
  output,
  signal,
} from '@angular/core';
import { AbstractControl, ControlContainer, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonIcon, IonInput, IonModal } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronDownOutline, lockClosed } from 'ionicons/icons';
import { MaskitoElementPredicate } from '@maskito/core';
import { MaskitoDirective } from '@maskito/angular';
import { SvgIconComponent } from 'angular-svg-icon';
import { CountryListModalComponent } from '@shared/components/phone-input/country-list-modal/country-list-modal.component';
import { PhoneCountry } from '@shared/components/phone-input/country.model';
import { countries, defaultCountry } from '@shared/components/phone-input/country-list';

@Component({
  selector: 'app-phone-input',
  templateUrl: './phone-input.component.html',
  styleUrls: ['./phone-input.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhoneInputComponent),
      multi: true,
    },
  ],
  imports: [IonInput, MaskitoDirective, IonIcon, SvgIconComponent, IonModal, CountryListModalComponent],
})
export class PhoneInputComponent implements ControlValueAccessor, OnInit {
  public label = input<string>();
  public type = input<string>('text');
  public clearOnEdit = input<boolean>(false);
  public formControlName = input<string>();
  public enableBackdrop = input<boolean>(false);
  public selectedCountryCode = input<string>();
  public countryCode = output<string>();
  public computedType = computed(() => (this.inputType() ? this.inputType() : this.type()));

  public inputType = signal<string | null>(null);
  public disabled = signal<boolean>(false);
  public selectedCountry = signal<PhoneCountry>(
    countries.find(c => c.countryCode === this.selectedCountryCode()) ?? defaultCountry
  );

  public readonly maskPredicate: MaskitoElementPredicate = async el => (el as HTMLIonInputElement).getInputElement();
  public value: string = '';
  public onTouched: () => void = () => {};
  private onChange: (value: string) => void = () => {};
  private control?: AbstractControl | null;

  constructor(
    @Optional() private controlContainer: ControlContainer,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({ lockClosed, chevronDownOutline });
  }

  public ngOnInit(): void {
    if (this.selectedCountryCode()) {
      const [country] = countries.filter(c => c.countryCode === this.selectedCountryCode());

      if (country) {
        this.selectedCountry.set(country);
      }
    }

    const formControlName = this.formControlName();

    if (formControlName && this.controlContainer) {
      this.control = this.controlContainer.control?.get(formControlName);
    }
  }

  public writeValue(value: string): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    this.cdr.markForCheck();
  }

  public onInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    this.value = inputValue;
    this.onChange(inputValue);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }

  public onSelect(country: PhoneCountry): void {
    this.writeValue('');
    this.selectedCountry.set(country);
    this.countryCode.emit(country.countryCode);
  }
}
