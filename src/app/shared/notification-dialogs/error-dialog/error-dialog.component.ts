import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationMessage } from '@shared/notification-dialogs/dialog.configs';

@Component({
  selector: 'app-error-dialog',
  templateUrl: './error-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule],
})
export class ErrorDialogComponent {
  @Input({ required: true }) public messages!: TranslationMessage[];
}
