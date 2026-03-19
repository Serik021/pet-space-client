import { Directive, HostListener, input, output, inject } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { I18nService } from '@core/i18n/i18n.service';
import { InterpolationParameters } from '@ngx-translate/core';
import { DeepPartial } from '@shared/models/utils';
import { Utils } from '@shared/helpers/utils';

interface ButtonConfig {
  text: string;
  handler: () => void;
}

interface ConfirmationConfig {
  confirmTitle: string;
  confirmMessage: string;
  confirmMessageParams?: InterpolationParameters;
  confirmButton: ButtonConfig;
  cancelButton: ButtonConfig;
}

@Directive({
  selector: '[appConfirm]',
})
export class ConfirmationDirective {
  private alertController = inject(AlertController);
  private i18nService = inject(I18nService);

  public confirmMessage = input<string>('confirmation_directive_message');
  public confirmTitle = input<string>('confirmation_directive_title');
  public confirmButton = input<string>('confirmation_directive_confirm_btn');
  public cancelButton = input<string>('confirmation_directive_cancel_btn');
  public confirmButtonColor = input<string>('danger');
  public cancelButtonColor = input<string>('medium');

  public confirmed = output<void>();
  public cancelled = output<void>();

  @HostListener('click', ['$event'])
  public async onClick(event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();

    await this.openConfirmationDialog();
  }

  public async openConfirmationDialog(confirmationConfig?: DeepPartial<ConfirmationConfig>): Promise<void> {
    const config = Utils.deepMerge<ConfirmationConfig>(this.getDefaultConfig(), confirmationConfig);

    const alert = await this.alertController.create({
      header: this.i18nService.instant(config.confirmTitle),
      message: this.i18nService.instant(config.confirmMessage, config.confirmMessageParams),
      buttons: [
        {
          text: this.i18nService.instant(config.cancelButton.text),
          role: 'cancel',
          cssClass: `alert-button-${this.cancelButtonColor()}`,
          handler: config.cancelButton.handler,
        },
        {
          text: this.i18nService.instant(config.confirmButton.text),
          cssClass: `alert-button-${this.confirmButtonColor()}`,
          handler: config.confirmButton.handler,
        },
      ],
    });

    await alert.present();
  }

  private getDefaultConfig(): ConfirmationConfig {
    return {
      confirmTitle: this.confirmTitle(),
      confirmMessage: this.confirmMessage(),
      confirmButton: {
        text: this.confirmButton(),
        handler: () => this.confirmed.emit(),
      },
      cancelButton: {
        text: this.cancelButton(),
        handler: () => this.cancelled.emit(),
      },
    };
  }
}
