import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  signal,
  inject,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UrlTree } from '@angular/router';
import { IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, NavController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';
import { StepComponent } from '@shared/components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TranslateModule, IonTitle, IonToolbar, IonHeader, IonContent, IonIcon],
})
export class StepperComponent implements AfterContentInit {
  private navController = inject(NavController);

  public steps = contentChildren(StepComponent);
  public step = signal(0);

  public backNavigationLink = input<string | string[] | UrlTree | undefined>();
  public currentStepComponent = computed(() => this.steps()[this.step()]);
  public title = computed(() => this.currentStepComponent().title());
  public currentStepTemplate = computed(() => this.currentStepComponent().templateRef());
  public currentProgress = computed(() => ((this.step() + 1) / this.steps().length) * 100);

  constructor() {
    addIcons({ chevronBackOutline });
  }

  public ngAfterContentInit(): void {
    this.updateActiveStep();
  }

  public nextStep(): void {
    const nextStep = this.step() + 1;
    if (this.step() < this.steps().length - 1) {
      this.step.set(nextStep);
      this.updateActiveStep();
    }
  }

  public prevStep(): void {
    const prevStep = this.step() - 1;
    if (this.step() >= 0) {
      this.step.set(prevStep);
      this.updateActiveStep();
    }
  }

  private updateActiveStep(): void {
    this.steps().forEach((stepComponent, index) => stepComponent.setActiveState(index === this.step()));
  }

  public navigateToPreviousScreen(): void {
    void this.navController.navigateBack(this.backNavigationLink()!);
  }
}
