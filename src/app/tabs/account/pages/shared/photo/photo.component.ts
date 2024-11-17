import { ChangeDetectionStrategy, Component, input, AfterContentInit, signal, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IonIcon, IonSkeletonText, LoadingController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { pencil } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { Image, UploadImageDirective } from '@shared/directives/upload-image.directive';
import { SvgIconComponent } from 'angular-svg-icon';
import { UserService } from '@tabs/account/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';

@Component({
  selector: 'app-photo',
  templateUrl: './photo.component.html',
  styleUrls: ['./photo.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UploadImageDirective, SvgIconComponent, ReactiveFormsModule, IonIcon, IonSkeletonText],
})
export class PhotoComponent implements OnInit, AfterContentInit, OnDestroy {
  private subscription = new Subscription();

  public formGroup = input.required<FormGroup>();
  public profileImage = signal<string | null>(null);
  public editMode = input<boolean>(false);
  public isLoading = input<boolean>(false);

  constructor(
    private userService: UserService,
    private logger: LoggerService,
    private loadingController: LoadingController
  ) {
    addIcons({ pencil });
  }

  public ngOnInit(): void {
    this.profileImage.set(this.formGroup().value?.profileImage);
  }

  public ngAfterContentInit(): void {
    this.subscription.add(
      this.formGroup().valueChanges.subscribe(data => {
        this.profileImage.set(data.profileImage);
      })
    );
  }

  public onImageChange(image: Image): void {
    void this.submitPhoto(image);
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.userService
      .uploadProfileImage(image.formData)
      .pipe(
        take(1),
        finalize(() => loading.dismiss())
      )
      .subscribe({
        next: () => this.formGroup().patchValue({ profileImage: image.sourceUrl }),
        error: error => this.logger.httpFatal('Upload profile image error: ', error),
      });
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
