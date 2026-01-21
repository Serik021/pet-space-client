import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, NavController } from '@ionic/angular/standalone';
import { SvgIconComponent } from 'angular-svg-icon';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-update-password-success',
  templateUrl: './update-password-success.component.html',
  imports: [IonContent, SvgIconComponent, ButtonComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdatePasswordSuccessComponent {
  private navController = inject(NavController);

  public navigateToLoginPage(): void {
    void this.navController.navigateRoot(['/', 'auth', 'login'], {
      animated: true,
      animationDirection: 'forward',
    });
  }
}
