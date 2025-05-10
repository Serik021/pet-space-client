import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  forwardRef,
  HostListener,
  input,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { IonDatetime, IonDatetimeButton, IonModal } from '@ionic/angular/standalone';
import { DatetimeChangeEventDetail } from '@ionic/angular';
import { IonDatetimeCustomEvent } from '@ionic/core';
import { I18nService } from '@core/i18n/i18n.service';
import { Presentation } from '@shared/components/datetime/datetime.model';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslateModule } from '@ngx-translate/core';
import { AgePipe } from '@tabs/pet/pipes/age.pipe';
import { format, toZonedTime } from 'date-fns-tz';

@Component({
  selector: 'app-date-card',
  templateUrl: './date-card.component.html',
  styleUrls: ['./date-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateCardComponent),
      multi: true,
    },
  ],
  imports: [IonDatetime, IonDatetimeButton, IonModal, ReactiveFormsModule, SvgIconComponent, TranslateModule, AgePipe],
})
export class DateCardComponent implements ControlValueAccessor, OnInit {
  public localCode = this.i18nService.localCode;
  public preferWheel = input<boolean>(false);
  public label = input.required<string>();
  public icon = input.required<string>();
  public displayAge = input<boolean>(false);
  public presentation = input<Presentation>('date-time');
  public disabled = input<boolean>(false);
  public disabledSource = signal<boolean | null>(null);
  public disabledState = computed(() => this.disabledSource() ?? this.disabled());
  public formControlName = input<string>();
  public datetimeId = crypto.randomUUID();
  public today = new Date().toISOString();

  public value?: string | string[] | null;

  public onTouched: () => void = () => {};
  private onChange: (value?: string | string[] | null) => void = () => {};
  private control?: AbstractControl | null;

  @ViewChild('datetimeButton', { read: ElementRef }) private datetimeButton!: ElementRef;

  @HostListener('click')
  public handleClick(): void {
    this.datetimeButton.nativeElement.shadowRoot.querySelector('button')?.click();
  }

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

    if (!inputValue || (inputValue && Array.isArray(inputValue))) {
      return;
    }

    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const date = new Date(inputValue);
    const zonedTime = toZonedTime(date, userTimeZone);
    this.value = format(zonedTime, "yyyy-MM-dd'T'HH:mm:ssXXX", { timeZone: userTimeZone });

    this.onChange(this.value);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }
}
