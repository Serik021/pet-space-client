import { ChangeDetectionStrategy, Component, inject, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import {
  IonContent,
  IonImg,
  IonRefresher,
  IonRefresherContent,
  IonRouterLink,
  IonSkeletonText,
  LoadingController,
  NavController,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { filter, tap } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { RequestState } from '@shared/enums/request-state';
import { SvgIconComponent } from 'angular-svg-icon';
import { ImageService } from '@core/services/images/image.service';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { WeightPipe } from '@shared/pipes/weight.pipe';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { TimeAgoPipe } from '@tabs/pet/pipes/time-ago.pipe';
import { Pet } from '@tabs/pet/models/pet/pet';
import { PetTypeMapper } from '@tabs/pet/models/pet/pet-types';
import { ModalService } from '@core/services/modal.service';
import {
  MoreActionsMenuComponent,
  PetProfileMoreActions,
} from '@tabs/pet/pages/pet-profile/more-actions-menu/more-actions-menu.component';
import { ConfirmationDirective } from '@shared/directives/confirmation.directive';

@Component({
  selector: 'app-pet-profile',
  templateUrl: './pet-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    TranslateModule,
    ReactiveFormsModule,
    NgTemplateOutlet,
    IonSkeletonText,
    SvgIconComponent,
    WeightPipe,
    IonRefresher,
    IonRefresherContent,
    IonRouterLink,
    RouterLink,
    HeaderComponent,
    TimeAgoPipe,
    IonImg,
  ],
  providers: [ConfirmationDirective],
})
export class PetProfileComponent implements ViewDidEnter, OnDestroy {
  private route = inject(ActivatedRoute);
  private petService = inject(PetService);
  private imageService = inject(ImageService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private measurementUnitService = inject(MeasurementUnitService);
  private modalService = inject(ModalService);
  private confirmationDirective = inject(ConfirmationDirective);

  public petProfile = signal<Pet | undefined>(undefined);
  public profileImage = signal<string | undefined>(undefined);
  public isImageLoading = signal(false);
  public requestState = signal(RequestState.Loading);
  public readonly RequestState = RequestState;
  public readonly petTypesMapper = PetTypeMapper;
  public selectedMeasurementUnit = this.measurementUnitService.selectedMeasurementUnitTitle;
  public measurementUnit = this.measurementUnitService.measurementUnit;
  private subscription = new Subscription();

  public ionViewDidEnter(): void {
    this.getPetProfile(this.route.snapshot.params.id);
  }

  private getProfilePhoto(imageId?: string): void {
    if (!imageId) {
      return;
    }

    this.isImageLoading.set(true);

    this.subscription.add(
      this.imageService
        .getImageById(imageId)
        .pipe(
          filter(Boolean),
          finalize(() => this.isImageLoading.set(false))
        )
        .subscribe({
          next: (profileImage: string) => this.profileImage.set(profileImage),
        })
    );
  }

  private getPetProfile(profileId: string, cb?: () => void): void {
    this.requestState.set(RequestState.Loading);

    this.subscription.add(
      this.petService
        .getPetProfile(profileId)
        .pipe(
          tap(pet => {
            this.requestState.set(RequestState.Success);
            this.getProfilePhoto(pet.imageId);
          }),
          finalize(() => cb?.())
        )
        .subscribe({
          next: pet => this.petProfile.set(pet),
          error: () => this.requestState.set(RequestState.Error),
        })
    );
  }

  public async deleteProfile(): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .deletePetProfile(this.petProfile()!.id)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => void this.navController.navigateBack(['/', 'pet']),
        })
    );
  }

  public handleRefresh(event: CustomEvent): void {
    const profileId = this.petProfile()!.id;
    PetCacheHandler.clearPetProfileCache(profileId);
    this.getPetProfile(profileId, () => void (event.target as HTMLIonRefresherElement).complete());
  }

  public async openMoreActionsMenu(): Promise<void> {
    const action = await this.modalService.openAndWait<MoreActionsMenuComponent, PetProfileMoreActions>({
      id: 'pet-profile-more-actions-menu',
      component: MoreActionsMenuComponent,
      componentProps: {
        petProfile: this.petProfile(),
      },
    });

    if (action !== undefined) {
      switch (action) {
        case PetProfileMoreActions.EDIT:
          void this.navController.navigateForward(['/', 'pet', 'pet-profile', this.petProfile()?.id, 'edit']);
          break;
        case PetProfileMoreActions.DELETE:
          void this.confirmationDirective.openConfirmationDialog({
            confirmMessage: 'delete_account_confirmation_message',
            confirmMessageParams: { petName: this.petProfile()!.name },
            confirmButton: {
              handler: () => {
                this.deleteProfile();
              },
            },
          });
          break;
      }
    }
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
