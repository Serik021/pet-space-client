import { ChangeDetectionStrategy, Component, Input, viewChild, inject, signal } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { IonContent, IonSpinner, ViewDidEnter } from '@ionic/angular/standalone';
import { EMPTY, finalize, Observable, Subject } from 'rxjs';
import { catchError, filter, switchMap, tap } from 'rxjs/operators';
import { City } from '@tabs/account/models/city';
import { TranslateModule } from '@ngx-translate/core';
import { SearchbarComponent } from '@tabs/account/pages/shared/searchbar/searchbar.component';
import { ModalService } from '@core/services/modal.service';

@Component({
  selector: 'app-city-autocomplete',
  templateUrl: './city-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, AsyncPipe, TranslateModule, SearchbarComponent, NgClass, IonSpinner],
})
export class CityAutocompleteComponent implements ViewDidEnter {
  private modalService = inject(ModalService);

  @Input({ required: true }) public handler!: (term: string) => Observable<City[]>;
  public searchbar = viewChild.required(SearchbarComponent);

  public inputChange = new Subject<string | null | undefined>();
  public cities$: Observable<City[]>;
  public loading = signal(false);

  constructor() {
    this.cities$ = this.inputChange.pipe(
      filter(Boolean),
      tap(() => this.loading.set(true)),
      switchMap(term =>
        this.handler(term).pipe(
          finalize(() => this.loading.set(false)),
          catchError(() => {
            return EMPTY;
          })
        )
      )
    );
  }

  public ionViewDidEnter(): void {
    this.searchbar().setFocus();
  }

  public handleInput(inputValue: string): void {
    this.inputChange.next(inputValue);
  }

  public dismiss(city?: City): void {
    void this.modalService.close(city);
  }
}
