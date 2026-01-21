import { Language } from '@core/i18n/language.enum';
import { Locale } from 'date-fns';
import { enUS, uk } from 'date-fns/locale';

export const LocaleCode = {
  EN: 'en-US',
  UK: 'uk-UA',
};

export type LocaleCodeValue = (typeof LocaleCode)[keyof typeof LocaleCode];

export const LocaleCodes = {
  [Language.en]: LocaleCode.EN,
  [Language.uk]: LocaleCode.UK,
};

export const dateFnsLocalisation: Record<LocaleCodeValue, Locale> = {
  [LocaleCode.EN]: enUS,
  [LocaleCode.UK]: uk,
};
