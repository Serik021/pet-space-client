import { HttpClient } from '@angular/common/http';
import { Injectable, signal, inject } from '@angular/core';
import { ActionSheetController } from '@ionic/angular/standalone';
import { OverlayEventDetail } from '@ionic/core/dist/types/utils/overlays-interface';
import { BehaviorSubject, EMPTY, Observable, of, zip } from 'rxjs';
import { catchError, filter, mergeMap, tap } from 'rxjs/operators';
import { InterpolationParameters, TranslateService } from '@ngx-translate/core';
import { LoggerService } from '@core/logger/logger.service';
import { Language, LanguageTitle } from '@core/i18n/language.enum';
import { TranslateHttpLoader } from '@core/i18n/translate-http-loader';
import { Device } from '@capacitor/device';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { LocaleCode, LocaleCodes } from '@shared/enums/locale-code';

interface LanguagePayload {
  language: Language;
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  private http = inject(HttpClient);
  private logger = inject(LoggerService);
  private translateService = inject(TranslateService);
  private storageService = inject(StorageService);
  private actionSheetCtrl = inject(ActionSheetController);

  private supportedLanguages: Language[] = [Language.en, Language.uk];
  private currentLanguageSubject = new BehaviorSubject<Language>(Language.en);
  private sourceNames = new Set<string>();
  private loadedSources = new Map<string, Record<string, string>>();

  public selectedLanguageTitle = signal(LanguageTitle[Language.en]);
  public localCode = signal(LocaleCode.EN);
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  constructor() {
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
    const selectedLanguage = await this.storageService.get<Language>(StorageKeys.Language);

    if (!selectedLanguage) {
      const languageCodeResult = await Device.getLanguageCode();
      const lg = languageCodeResult.value as Language;

      return this.supportedLanguages.includes(lg) ? lg : Language.en;
    }

    return selectedLanguage;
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
          this.logger.error(`Translations with path ${path} failed to load`, error);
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
    this.selectedLanguageTitle.set(LanguageTitle[language]);
    this.localCode.set(LocaleCodes[language]);
    void this.storageService.set(StorageKeys.Language, language);
    this.currentLanguageSubject.next(language);
  }

  public addSourceName(sourceName: string): void {
    this.sourceNames.add(sourceName);
  }

  public instant(key: string, interpolateParams?: InterpolationParameters): string {
    return this.translateService.instant(key, interpolateParams);
  }

  public async presentLanguageOptions(): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header: this.instant('settings_language_title'),
      buttons: [
        {
          text: this.instant(LanguageTitle[Language.en]),
          data: {
            language: Language.en,
          },
        },
        {
          text: this.instant(LanguageTitle[Language.uk]),
          data: {
            language: Language.uk,
          },
        },
      ],
    });

    await actionSheet.present();

    void actionSheet.onDidDismiss().then(({ data }: OverlayEventDetail<LanguagePayload>) => {
      if (data) {
        this.use(data.language);
      }
    });
  }
}
