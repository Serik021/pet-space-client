import { Directive, HostListener, input, output, inject } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { I18nService } from '@core/i18n/i18n.service';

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

    const alert = await this.alertController.create({
      header: this.i18nService.instant(this.confirmTitle()),
      message: this.i18nService.instant(this.confirmMessage()),
      buttons: [
        {
          text: this.i18nService.instant(this.cancelButton()),
          role: 'cancel',
          cssClass: `alert-button-${this.cancelButtonColor()}`,
          handler: () => {
            this.cancelled.emit();
          },
        },
        {
          text: this.i18nService.instant(this.confirmButton()),
          cssClass: `alert-button-${this.confirmButtonColor()}`,
          handler: () => {
            this.confirmed.emit();
          },
        },
      ],
    });

    await alert.present();
  }
}
