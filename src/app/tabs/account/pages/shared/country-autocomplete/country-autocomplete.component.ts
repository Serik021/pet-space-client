import { ChangeDetectionStrategy, Component, Input, viewChild, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { SearchbarInputEventDetail } from '@ionic/angular';
import { IonSearchbarCustomEvent } from '@ionic/core';
import {
  IonAvatar,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  ModalController,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline, closeOutline } from 'ionicons/icons';
import { EMPTY, Observable, Subject } from 'rxjs';
import { catchError, filter, switchMap } from 'rxjs/operators';
import { Country } from '@tabs/account/models/country';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-country-autocomplete',
  templateUrl: './country-autocomplete.component.html',
  styleUrls: ['./country-autocomplete.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonSearchbar,
    IonLabel,
    IonAvatar,
    IonItem,
    IonList,
    IonContent,
    AsyncPipe,
    SvgIconComponent,
    IonIcon,
    TranslateModule,
  ],
})
export class CountryAutocompleteComponent implements ViewDidEnter {
  private modalController = inject(ModalController);

  @Input({ required: true }) public handler!: (term: string) => Observable<Country[]>;

  public searchbar = viewChild.required(IonSearchbar);
  public inputChange = new Subject<string | null | undefined>();
  public countries$: Observable<Country[]>;
  public disablePreventBlur = false;

  constructor() {
    addIcons({ closeCircleOutline, closeOutline });

    this.countries$ = this.inputChange.pipe(
      filter(Boolean),
      switchMap(term =>
        this.handler(term).pipe(
          catchError(() => {
            this.disablePreventBlur = true;
            return EMPTY;
          })
        )
      )
    );
  }

  public ionViewDidEnter(): void {
    void this.searchbar().setFocus();
  }

  public handleInput(inputValue: IonSearchbarCustomEvent<SearchbarInputEventDetail>): void {
    this.inputChange.next(inputValue.detail.value);
  }

  public dismiss(country?: Country): void {
    void this.modalController.dismiss(country);
  }

  public preventBlur(event: IonSearchbarCustomEvent<void>): void {
    if (this.disablePreventBlur) {
      return;
    }

    event.preventDefault();
    void this.searchbar().setFocus();
  }
}
