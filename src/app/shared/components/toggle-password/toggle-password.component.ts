import { ChangeDetectionStrategy, Component, contentChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { InputComponent } from '@shared/components/input/input.component';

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
  public input = contentChild.required(InputComponent);

  constructor() {
    addIcons({ eyeOutline, eyeOffOutline });
  }

  public toggleShow(): void {
    this.showPassword = !this.showPassword;
    this.input().inputType.set(this.showPassword ? 'text' : 'password');
  }
}
