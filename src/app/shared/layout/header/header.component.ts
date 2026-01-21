import { ChangeDetectionStrategy, Component, computed, contentChild, ElementRef } from '@angular/core';
import { IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  imports: [IonHeader, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  public startSlot = contentChild('start', { read: ElementRef });
  public endSlot = contentChild('end', { read: ElementRef });
  public readonly hasStart = computed(() => !!this.startSlot());
  public readonly hasEnd = computed(() => !!this.endSlot());
}
