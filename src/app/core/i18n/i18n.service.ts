import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, Observable, of, zip } from 'rxjs';
import { catchError, tap, filter, mergeMap } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { LoggerService } from '@core/logger/logger.service';
import { Language } from '@core/i18n/language.enum';
import { TranslateHttpLoader } from '@core/i18n/translate-http-loader';
import { Device } from '@capacitor/device';

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private supportedLanguages: Language[] = [Language.en, Language.uk];
  private currentLanguageSubject = new BehaviorSubject<Language>(Language.en);
  private sourceNames = new Set<string>();
  private loadedSources = new Map<string, Record<string, string>>();

  constructor(
    private http: HttpClient,
    private loggerService: LoggerService,
    private translateService: TranslateService
  ) {
    this.currentLanguageSubject
      .pipe(
        filter(() => !!this.sourceNames.size),
        mergeMap(() => this.load())
      )
      .subscribe();
  }

  public get currentLanguage(): Language {
    return this.currentLanguageSubject.getValue();
  }

  public async getDeviceLanguage(): Promise<Language> {
    const languageCodeResult = await Device.getLanguageCode();
    const lg = languageCodeResult.value as Language;

    return this.supportedLanguages.includes(lg) ? lg : Language.en;
  }

  private loadSource(sourceName: string): Observable<Record<string, string>> {
    const path = `./assets/i18n/${sourceName}/`;
    const language = this.currentLanguage;
    const translationsKey = `${language}-${sourceName}`;
    const source = this.loadedSources.get(translationsKey);

    if (source) {
      this.translateService.use(this.currentLanguage);
      return of(source);
    } else {
      return new TranslateHttpLoader(this.http, path).getTranslation(language).pipe(
        tap(translations => {
          this.translateService.setTranslation(language, translations, true);
          this.loadedSources.set(translationsKey, translations);
        }),
        catchError(error => {
          this.loggerService.error(`Translations with path ${path} failed to load`, error);
          return EMPTY;
        })
      );
    }
  }

  public loadTranslations(): Observable<readonly Record<string, string>[]> {
    const observables: Observable<Record<string, string>>[] = [];

    for (const sourceName of this.sourceNames) {
      observables.push(this.loadSource(sourceName));
    }

    return zip(observables).pipe(tap(() => this.translateService.use(this.currentLanguage)));
  }

  private load(): Observable<readonly Record<string, string>[]> {
    return this.loadTranslations();
  }

  public use(language: Language): void {
    this.currentLanguageSubject.next(language);
  }

  public addSourceName(sourceName: string): void {
    this.sourceNames.add(sourceName);
  }
}
