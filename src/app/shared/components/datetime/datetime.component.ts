import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  forwardRef,
  input,
  OnInit,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { IonDatetime, IonDatetimeButton, IonInput, IonModal } from '@ionic/angular/standalone';
import { DatetimeChangeEventDetail } from '@ionic/angular';
import { IonDatetimeCustomEvent } from '@ionic/core';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { I18nService } from '@core/i18n/i18n.service';
import { Presentation } from '@shared/components/datetime/datetime.model';

@Component({
  selector: 'app-datetime',
  templateUrl: './datetime.component.html',
  styleUrls: ['./datetime.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatetimeComponent),
      multi: true,
    },
  ],
  imports: [IonDatetime, IonDatetimeButton, IonModal, ReactiveFormsModule, ValidationErrorDirective, IonInput],
})
export class DatetimeComponent implements ControlValueAccessor, OnInit {
  public localCode = this.i18nService.localCode;
  public preferWheel = input<boolean>(false);
  public presentation = input<Presentation>('date-time');
  public disabled = input<boolean>(false);
  public disabledSource = signal<boolean | null>(null);
  public disabledState = computed(() => this.disabledSource() ?? this.disabled());
  public formControlName = input<string>();

  public value?: string | string[] | null;

  public onTouched: () => void = () => {};
  private onChange: (value?: string | string[] | null) => void = () => {};
  private control?: AbstractControl | null;

  constructor(
    private i18nService: I18nService,
    private controlContainer: ControlContainer,
    private cdr: ChangeDetectorRef
  ) {}

  public ngOnInit(): void {
    const formControlName = this.formControlName();

    if (formControlName) {
      this.control = this.controlContainer.control?.get(formControlName);
    }
  }

  public writeValue(value?: string | string[] | null): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: (value?: string | string[] | null) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabledSource.set(isDisabled);
    this.cdr.markForCheck();
  }

  public changeInput(event: IonDatetimeCustomEvent<DatetimeChangeEventDetail>): void {
    const inputValue = event.detail.value;
    this.value = inputValue;
    this.onChange(inputValue);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }
}
