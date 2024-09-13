import { Injectable } from '@angular/core';
import { Device } from '@capacitor/device';
import { Language } from '@core/i18n/language.enum';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private supportedLanguages: Language[] = [Language.en, Language.uk];

  public async getDeviceLanguage(): Promise<Language> {
    const languageCodeResult = await Device.getLanguageCode();
    const lg = languageCodeResult.value as Language;

    return this.supportedLanguages.includes(lg) ? lg : Language.en;
  }
}
