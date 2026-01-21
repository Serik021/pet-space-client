import { ChangeDetectionStrategy, Component, input, OnDestroy, OnInit, signal, inject } from '@angular/core';
import { IonImg, IonSkeletonText } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { Pet } from '@tabs/pet/models/pet/pet';
import { ImageService } from '@core/services/images/image.service';
import { RequestState } from '@shared/enums/request-state';
import { SvgIconComponent } from 'angular-svg-icon';
import { PetTypeMapper } from '@tabs/pet/models/pet/pet-types';
import { TranslateModule } from '@ngx-translate/core';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { TimeAgoPipe } from '@tabs/pet/pipes/time-ago.pipe';

@Component({
  selector: 'app-pet-profile-card',
  templateUrl: './pet-profile-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonImg, IonSkeletonText, SvgIconComponent, TranslateModule, TimeAgoPipe],
})
export class PetProfileCardComponent implements OnInit, OnDestroy {
  private imageService = inject(ImageService);
  private petService = inject(PetService);

  public petProfile = input.required<Pet>();
  public petProfileImage = signal<string | undefined>(undefined);
  public imageRequestState = signal<RequestState>(RequestState.Initial);
  public readonly RequestState = RequestState;
  public readonly petTypesMapper = PetTypeMapper;
  private subscription = new Subscription();

  public ngOnInit(): void {
    this.getPetImage();
    this.subscription.add(this.petService.imageUpdate$.subscribe(() => this.getPetImage()));
  }

  public getPetImage(): void {
    const imageId = this.petProfile().imageId;

    if (imageId) {
      this.imageRequestState.set(RequestState.Loading);

      this.subscription.add(
        this.imageService.getImageById(imageId).subscribe({
          next: image => {
            this.petProfileImage.set(image);
            this.imageRequestState.set(RequestState.Success);
          },
          error: () => this.imageRequestState.set(RequestState.Error),
        })
      );
    }
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
