import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { IonBackButton, IonContent, IonHeader, IonSkeletonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { filter, take, tap } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { FormUtils } from '@shared/form/form-utils';
import { PetAccountControls } from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { LoggerService } from '@core/logger/logger.service';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetTypeMapper } from '@tabs/pet/models/pet-types.enum';
import { DateCardComponent } from '@tabs/pet/pages/create-pet-profile/components/date-card/date-card.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { RequestState } from '@shared/enums/request-state';

@Component({
  selector: 'app-pet-profile',
  templateUrl: './pet-profile.component.html',
  styleUrls: ['./pet-profile.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslateModule,
    IonBackButton,
    PhotoComponent,
    ReactiveFormsModule,
    DateCardComponent,
    ValidationErrorDirective,
    NgTemplateOutlet,
    IonSkeletonText,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PetProfileComponent implements OnInit {
  public petAccountInformationForm!: FormGroup;
  public editMode = signal(false);
  public isLoading = signal(true);
  public requestState = signal(RequestState.Loading);
  public readonly RequestState = RequestState;
  public readonly petTypesMapper = PetTypeMapper;

  constructor(
    private route: ActivatedRoute,
    private logger: LoggerService,
    private petService: PetService
  ) {}

  public ngOnInit(): void {
    this.buildForm();
    this.getPetProfile(this.route.snapshot.params.id);
  }

  private buildForm(): void {
    this.petAccountInformationForm = FormUtils.buildForm(PetAccountControls);
    this.setControlsState([this.dateOfBirthControl(), this.dateOfAdoptionControl()]);
  }

  private dateOfBirthControl(): AbstractControl | null {
    return this.petAccountInformationForm.get('dateOfBirth');
  }

  private dateOfAdoptionControl(): AbstractControl | null {
    return this.petAccountInformationForm.get('dateOfAdoption');
  }

  private getProfilePhoto(imageId?: string): void {
    if (!imageId) {
      return;
    }

    this.petService
      .getProfileImage(imageId)
      .pipe(filter(Boolean), take(1))
      .subscribe({
        next: (profileImage: string) => {
          this.petAccountInformationForm.patchValue({
            profileImage,
          });
        },
        error: error => this.logger.httpFatal('Get profile image error: ', error),
      });
  }

  private getPetProfile(profileId: string): void {
    this.petService
      .getPetProfile(profileId)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        tap(pet => {
          this.requestState.set(RequestState.Success);
          this.getProfilePhoto(pet.imageId);
        })
      )
      .subscribe({
        next: pet => this.petAccountInformationForm.patchValue(pet),
        error: error => {
          this.logger.httpFatal('Get pet profile error: ', error);
          this.requestState.set(RequestState.Error);
        },
      });
  }

  private setControlsState(controls: (AbstractControl | null)[]): void {
    for (const control of controls) {
      this.editMode() ? control?.enable() : control?.disable();
    }
  }
}
