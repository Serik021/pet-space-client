import { MockService } from 'ng-mocks';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from '@core/i18n/language.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;

  beforeEach(() => {
    component = new AppComponent(MockService(TranslateService), MockService(LanguageService));
  });

  it('should create the app', async () => {
    expect(component).toBeTruthy();
  });
});
