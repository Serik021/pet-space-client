import { ChangeDetectionStrategy, ChangeDetectorRef, Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { CarouselComponent } from '@shared/components/carousel/carousel.component';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetProfileCardComponent } from '@tabs/pet/components/pet-profile-card/pet-profile-card.component';
import { Pet } from '@tabs/pet/models/pet/pet';
import { CarouselSlideComponent } from '@shared/components/carousel/carousel-slide/carousel-slide.component';
import { RequestState } from '@shared/enums/request-state';
import { SvgIconComponent } from 'angular-svg-icon';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';

@Component({
  selector: 'app-pet',
  templateUrl: './pet.page.html',
  styleUrls: ['./pet.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonButton,
    RouterLink,
    CarouselComponent,
    PetProfileCardComponent,
    CarouselSlideComponent,
    IonSkeletonText,
    SvgIconComponent,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class PetPage implements ViewDidEnter {
  private petService = inject(PetService);
  private cdr = inject(ChangeDetectorRef);

  public petProfiles$!: Observable<Pet[]>;
  public requestState = signal(RequestState.Loading);
  public readonly RequestState = RequestState;

  public ionViewDidEnter(): void {
    this.requestState.set(RequestState.Loading);
    this.petProfiles$ = this.petService.getPetProfiles().pipe(tap(() => this.requestState.set(RequestState.Success)));
    this.cdr.markForCheck();
  }

  public handleRefresh(event: CustomEvent): void {
    this.requestState.set(RequestState.Loading);
    PetCacheHandler.clearPetProfileListCacheWithImages();

    this.petProfiles$ = this.petService.getPetProfiles().pipe(
      tap(() => {
        this.requestState.set(RequestState.Success);
        void (event.target as HTMLIonRefresherElement).complete();
      })
    );
  }
}
