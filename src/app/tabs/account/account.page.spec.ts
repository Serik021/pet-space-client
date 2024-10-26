import { ActionSheetController, LoadingController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { ThemeService } from '@auth/services/theme.service';
import { I18nService } from '@core/i18n/i18n.service';
import { AccountPage } from './account.page';

describe('AccountPage', () => {
  let component: AccountPage;

  beforeEach(async () => {
    component = new AccountPage(
      MockService(AuthService),
      MockService(LoadingController),
      MockService(LoggerService),
      MockService(ActionSheetController),
      MockService(ThemeService),
      MockService(I18nService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
