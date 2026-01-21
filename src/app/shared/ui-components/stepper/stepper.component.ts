import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  signal,
  inject,
  viewChild,
  ElementRef,
  effect,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { UrlTree } from '@angular/router';
import { NavController, AnimationController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';
import { StepComponent } from '@shared/ui-components/stepper/step/step.component';

@Component({
  selector: 'app-stepper',
  templateUrl: './stepper.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TranslateModule, NgClass],
})
export class StepperComponent implements AfterContentInit {
  private navController = inject(NavController);
  private animationController = inject(AnimationController);

  public steps = contentChildren(StepComponent);
  public currentStep = signal(0);
  public previousStep: number | undefined = undefined;
  public container = viewChild<ElementRef>('container');

  public backNavigationLink = input<string | string[] | UrlTree | undefined>();
  public currentStepComponent = computed(() => this.steps()[this.currentStep()]);
  public title = computed(() => this.currentStepComponent().title());
  public currentStepTemplate = computed(() => this.currentStepComponent().templateRef());
  public currentProgress = computed(() => ((this.currentStep() + 1) / this.steps().length) * 100);

  constructor() {
    addIcons({ chevronBackOutline });

    effect(async () => {
      const currentStep = this.currentStep();

      if (this.previousStep === undefined) {
        return;
      }

      const animation = this.animationController
        .create()
        .addElement(this.container()?.nativeElement)
        .duration(540)
        .iterations(1)
        .easing('cubic-bezier(0.36, 0.66, 0.04, 1)')
        .delay(0);

      currentStep > this.previousStep
        ? void animation.fromTo('transform', 'translateX(40%)', 'translateX(0)').play()
        : void animation.fromTo('transform', 'translateX(-40%)', 'translateX(0)').play();
    });
  }

  public ngAfterContentInit(): void {
    this.updateActiveStep();
  }

  public nextStep(): void {
    const nextStep = this.currentStep() + 1;
    if (this.currentStep() < this.steps().length - 1) {
      this.previousStep = this.currentStep();
      this.currentStep.set(nextStep);
      this.updateActiveStep();
    }
  }

  public prevStep(): void {
    const prevStep = this.currentStep() - 1;
    if (this.currentStep() >= 0) {
      this.previousStep = this.currentStep();
      this.currentStep.set(prevStep);
      this.updateActiveStep();
    }
  }

  public goToStep(step: number): void {
    if (step > 0 && step <= this.steps().length) {
      this.previousStep = this.currentStep();
      this.currentStep.set(step - 1);
    }
  }

  private updateActiveStep(): void {
    this.steps().forEach((stepComponent, index) => stepComponent.setActiveState(index === this.currentStep()));
  }

  public navigateToPreviousScreen(): void {
    void this.navController.navigateBack(this.backNavigationLink()!);
  }

  public back(): void {
    this.currentStep() === 0 && this.backNavigationLink() ? this.navigateToPreviousScreen() : this.prevStep();
  }
}
