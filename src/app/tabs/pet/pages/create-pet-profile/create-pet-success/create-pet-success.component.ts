import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, NavController } from '@ionic/angular/standalone';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-create-pet-success',
  templateUrl: './create-pet-success.component.html',
  imports: [ButtonComponent, IonContent, SvgIconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreatePetSuccessComponent {
  private navController = inject(NavController);

  public navigateToPetPage(): void {
    this.navigateTo(['/', 'pet']);
  }

  public navigateToCreatePetProfilePage(): void {
    this.navigateTo(['/', 'pet', 'create-profile']);
  }

  private navigateTo(path: string[]): void {
    void this.navController.navigateRoot(path, {
      animated: true,
      animationDirection: 'forward',
    });
  }
}
