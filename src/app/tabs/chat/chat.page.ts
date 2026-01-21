import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { TranslateModule } from '@ngx-translate/core';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { NavBarComponent } from '@shared/layout/nav-bar/nav-bar.component';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, FormsModule, TranslateModule, HeaderComponent, NavBarComponent],
})
export class ChatPage {}
