import { ActionSheetController, LoadingController } from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { ThemeService } from '@auth/services/theme.service';
import { I18nService } from '@core/i18n/i18n.service';
import { mockSignal } from '@shared/helpers/testing-utils';
import { Theme, ThemeTitle } from '@shared/enums/theme.enum';
import { Language, LanguageTitle } from '@core/i18n/language.enum';
import { AccountPage } from './account.page';

describe('AccountPage', () => {
  let component: AccountPage;

  beforeEach(async () => {
    component = new AccountPage(
      jasmine.createSpyObj<AuthService>(['logout']),
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<LoggerService>(['httpFatal']),
      jasmine.createSpyObj<ActionSheetController>(['create']),
      jasmine.createSpyObj<ThemeService>(['setTheme'], { selectedThemeTitle: mockSignal(ThemeTitle[Theme.System]) }),
      jasmine.createSpyObj<I18nService>(['instant', 'use'], {
        selectedLanguageTitle: mockSignal(LanguageTitle[Language.en]),
      })
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
