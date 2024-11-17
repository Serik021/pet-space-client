import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { TranslateModule } from '@ngx-translate/core';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/new-password.form';
import { passwordMatchValidator } from '@shared/form/validators';
import { FormUtils } from '@shared/form/form-utils';
import { ResetPasswordPayload } from '@auth/models/auth.model';
import { AuthService } from '@auth/services/auth/auth.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { FORGOT_PASSWORD_EMAIL_KEY, FORGOT_PASSWORD_VERIFICATION_CODE_KEY } from '@auth/services/storage/storage-keys';
import { Utils } from '@shared/helpers/utils';
import { ModalService } from '@auth/services/modal.service';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { NewPasswordControls } from '@auth/form-controls/new-password.controls';

@Component({
  selector: 'app-new-password',
  templateUrl: './new-password.component.html',
  styleUrls: ['./new-password.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonBackButton,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    FormsModule,
    IonButton,
    ReactiveFormsModule,
    TogglePasswordComponent,
    TranslateModule,
    InputComponent,
    ValidationErrorDirective,
  ],
})
export class NewPasswordComponent implements OnInit {
  public newPasswordForm!: FormGroup;
  protected readonly validationMessages = VALIDATION_MESSAGES;
  public readonly routeAnimationDuration = 200;

  constructor(
    private loadingController: LoadingController,
    private authService: AuthService,
    private storageService: StorageService,
    private navController: NavController,
    private modalService: ModalService
  ) {}

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.newPasswordForm = FormUtils.buildForm(NewPasswordControls, { validators: passwordMatchValidator() });
  }

  public async setNewPassword(): Promise<void> {
    FormUtils.validateForm(this.newPasswordForm);

    if (!this.newPasswordForm.valid) {
      return;
    }

    const resetPasswordPayload: ResetPasswordPayload = {
      email: await this.storageService.get(FORGOT_PASSWORD_EMAIL_KEY),
      resetCode: await this.storageService.get(FORGOT_PASSWORD_VERIFICATION_CODE_KEY),
      newPassword: this.newPasswordForm.controls.password.value,
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.authService
      .resetPassword(resetPasswordPayload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: async () => {
          void this.storageService.remove(FORGOT_PASSWORD_EMAIL_KEY);
          void this.storageService.remove(FORGOT_PASSWORD_VERIFICATION_CODE_KEY);
          void this.navController.navigateForward(['/', 'auth', 'login']);
          await Utils.delay(this.routeAnimationDuration);
          void this.modalService.success([{ key: 'new_password_success_message' }]);
        },
      });
  }
}
