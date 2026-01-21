import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-layout',
  templateUrl: 'layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, IonRouterOutlet],
})
export class LayoutComponent {}
