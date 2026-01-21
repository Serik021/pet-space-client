import { ChangeDetectionStrategy, Component, Input, inject, viewChild, signal } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonSpinner, ViewDidEnter } from '@ionic/angular/standalone';
import { EMPTY, Observable, Subject, finalize } from 'rxjs';
import { catchError, filter, switchMap, tap } from 'rxjs/operators';
import { Country } from '@tabs/account/models/country';
import { TranslateModule } from '@ngx-translate/core';
import { ModalService } from '@core/services/modal.service';
import { SearchbarComponent } from '@tabs/account/pages/shared/searchbar/searchbar.component';

@Component({
  selector: 'app-country-autocomplete',
  templateUrl: './country-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, AsyncPipe, TranslateModule, ReactiveFormsModule, SearchbarComponent, NgClass, IonSpinner],
})
export class CountryAutocompleteComponent implements ViewDidEnter {
  private modalService = inject(ModalService);

  @Input({ required: true }) public handler!: (term: string) => Observable<Country[]>;
  public searchbar = viewChild.required(SearchbarComponent);

  public inputChange = new Subject<string | null | undefined>();
  public countries$: Observable<Country[]>;
  public loading = signal(false);

  constructor() {
    this.countries$ = this.inputChange.pipe(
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

  public dismiss(country?: Country): void {
    void this.modalService.close(country);
  }
}
