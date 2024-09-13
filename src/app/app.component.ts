import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { TranslateService } from '@ngx-translate/core';
import { Language } from '@core/i18n/language.enum';
import { LanguageService } from '@core/i18n/language.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  constructor(
    private translateService: TranslateService,
    private languageService: LanguageService
  ) {
    this.translateService.setDefaultLang(Language.en);
  }

  public async ngOnInit(): Promise<void> {
    const language = await this.languageService.getDeviceLanguage();
    this.translateService.use(language);
  }
}
