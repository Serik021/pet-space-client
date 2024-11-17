import { AfterContentInit, ChangeDetectionStrategy, Component, computed, contentChildren, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IonButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { StepComponent } from '@shared/components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    IonButton,
    IonIcon,
    TranslateModule,
    IonTitle,
    IonToolbar,
    IonHeader,
    SvgIconComponent,
    IonContent,
  ],
})
export class StepperComponent implements AfterContentInit {
  public steps = contentChildren(StepComponent);
  public step = signal(0);

  public currentStepComponent = computed(() => this.steps()[this.step()]);
  public title = computed(() => this.currentStepComponent().title());
  public currentStepTemplate = computed(() => this.currentStepComponent().templateRef());
  public currentProgress = computed(() => ((this.step() + 1) / this.steps().length) * 100);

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
}
