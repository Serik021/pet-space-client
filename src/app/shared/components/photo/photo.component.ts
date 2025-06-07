import {
  ChangeDetectionStrategy,
  Component,
  input,
  AfterContentInit,
  signal,
  OnDestroy,
  OnInit,
  output,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IonIcon, IonImg, IonSkeletonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { pencil } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { Image, UploadImageDirective } from '@shared/directives/upload-image.directive';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-photo',
  templateUrl: './photo.component.html',
  styleUrls: ['./photo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UploadImageDirective, SvgIconComponent, ReactiveFormsModule, IonIcon, IonSkeletonText, IonImg],
})
export class PhotoComponent implements OnInit, AfterContentInit, OnDestroy {
  private subscription = new Subscription();

  public formGroup = input.required<FormGroup>();
  public editMode = input<boolean>(false);
  public isLoading = input<boolean>(false);
  public placeholder = input.required<string>();
  public profileImage = signal<string | null>(null);
  public imageChange = output<Image>();

  constructor() {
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
    this.imageChange.emit(image);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
