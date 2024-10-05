import { ChangeDetectionStrategy, Component, ContentChild } from '@angular/core';
import { IonIcon, IonInput } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-toggle-password',
  templateUrl: './toggle-password.component.html',
  styleUrls: ['./toggle-password.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonIcon],
})
export class TogglePasswordComponent {
  public showPassword = false;

  @ContentChild(IonInput) private input!: IonInput;

  constructor() {
    addIcons({ eyeOutline, eyeOffOutline });
  }

  public toggleShow(): void {
    this.showPassword = !this.showPassword;
    this.input.type = this.showPassword ? 'text' : 'password';
  }
}
