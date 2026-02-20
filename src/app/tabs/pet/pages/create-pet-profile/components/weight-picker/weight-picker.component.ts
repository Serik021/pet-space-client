import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { TranslatePipe } from '@ngx-translate/core';
import { ModalService } from '@core/services/modal.service';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Utils } from '@shared/helpers/utils';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';

@Component({
  selector: 'app-weight-picker',
  templateUrl: './weight-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, ButtonComponent, TranslatePipe, IonContent],
})
export class WeightPickerComponent implements AfterViewInit {
  private modalService = inject(ModalService);
  private measurementUnitService = inject(MeasurementUnitService);

  public minWeight = input<number>(0);
  public maxWeight = input<number>(100);
  public step = input<number>(1);
  public initialWeight = input<number>(0);
  public weightChange = output<number>();
  public rulerContainer = viewChild<ElementRef>('rulerContainer');

  public currentWeight = signal<number>(0);
  public rulerOffset = signal<number>(0);
  public selectedMeasurementUnitTitle = this.measurementUnitService.selectedMeasurementUnitTitle;

  public weightRawInput = signal<string>('');
  public hasDecimalSeparator = computed(() => /[,.]$/.test(this.weightRawInput()));

  private isDragging: boolean = false;
  private startX: number = 0;
  private startOffset: number = 0;
  private lastHapticWeight: number = 0;
  private isInitialized: boolean = false;

  public constructor() {
    effect(() => {
      const newWeight = this.initialWeight();

      if (this.isInitialized) {
        this.currentWeight.set(newWeight);
        this.updateRulerForWeight(newWeight);
        this.lastHapticWeight = newWeight;
      }
    });
  }

  public async ngAfterViewInit(): Promise<void> {
    this.currentWeight.set(this.initialWeight());
    this.lastHapticWeight = this.initialWeight();

    await Utils.delay(50); // Wait until modal is fully rendered

    this.centerRuler();
    this.isInitialized = true;
  }

  private centerRuler(): void {
    const weight = this.currentWeight();
    this.updateRulerForWeight(weight);
  }

  public onTouchStart(event: TouchEvent): void {
    this.isDragging = true;
    this.startX = event.touches[0].clientX;
    this.startOffset = this.rulerOffset();
    this.lastHapticWeight = this.currentWeight();
    event.preventDefault();
  }

  public onTouchMove(event: TouchEvent): void {
    if (!this.isDragging) {
      return;
    }

    const currentX = event.touches[0].clientX;
    const deltaX = currentX - this.startX;

    this.updateRulerPosition(deltaX);

    event.preventDefault();
  }

  public onTouchEnd(event: TouchEvent): void {
    this.isDragging = false;
    event.preventDefault();
  }

  public onMouseDown(event: MouseEvent): void {
    this.isDragging = true;
    this.startX = event.clientX;
    this.startOffset = this.rulerOffset();
    this.lastHapticWeight = this.currentWeight();
    event.preventDefault();
  }

  public onMouseMove(event: MouseEvent): void {
    if (!this.isDragging) {
      return;
    }

    const deltaX = event.clientX - this.startX;
    this.updateRulerPosition(deltaX);
  }

  public onMouseUp(): void {
    this.isDragging = false;
  }

  private triggerHaptic(): void {
    if (Haptics) {
      void Haptics.impact({ style: ImpactStyle.Light });
    }
  }

  private updateRulerPosition(deltaX: number): void {
    const newOffset = this.startOffset + deltaX;

    // Calculate weight based on ruler position
    const containerWidth = this.rulerContainer()?.nativeElement.offsetWidth || 0;
    const centerOffset = containerWidth / 2;

    // Calculate how far we've moved from center
    const distanceFromCenter = -newOffset + centerOffset;

    // Each tick is separated by 14px (2px width + 12px gap)
    const tickSpacing = 14;
    const tickIndex = Math.round(distanceFromCenter / tickSpacing);

    // Convert tick index to weight (each tick represents one step)
    let newWeight = this.minWeight() + tickIndex * this.step();

    // Clamp to min/max
    newWeight = Math.max(this.minWeight(), Math.min(this.maxWeight(), newWeight));

    // Round to step
    newWeight = Math.round(newWeight / this.step()) * this.step();

    // Trigger haptic feedback when weight changes
    if (newWeight !== this.lastHapticWeight) {
      this.triggerHaptic();
      this.lastHapticWeight = newWeight;
    }

    // Snap ruler to the exact position for this weight
    this.updateRulerForWeight(newWeight);

    const roundedWeight = parseFloat(newWeight.toFixed(2));
    this.currentWeight.set(roundedWeight);
    this.weightChange.emit(roundedWeight);
  }

  public onWeightInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let rawValue = input.value;

    // update the signal from what the user typed (before sanitizing)
    this.weightRawInput.set(rawValue);

    // If input is empty, replace with '0'
    if (!rawValue) {
      input.value = '0';
      const min = this.minWeight();
      this.currentWeight.set(min);
      this.weightChange.emit(min);
      this.updateRulerForWeight(min);
      return;
    }

    // Remove invalid characters (allow digits, comma, dot)
    rawValue = rawValue.replace(/[^0-9.,]/g, '');

    // Prevent consecutive decimal separators
    rawValue = rawValue.replace(/([.,])\1+/g, '$1');

    // Only allow one decimal separator
    const firstCommaIndex = rawValue.indexOf(',');
    const firstDotIndex = rawValue.indexOf('.');

    if (firstCommaIndex !== -1 && firstDotIndex !== -1) {
      if (firstCommaIndex < firstDotIndex) {
        rawValue = rawValue.replace(/\./g, '');
      } else {
        rawValue = rawValue.replace(/,/g, '');
      }
    }

    // Limit to 2 decimal places
    const decimalMatch = rawValue.match(/[.,](\d*)$/);

    if (decimalMatch && decimalMatch[1].length > 2) {
      rawValue = rawValue.slice(0, -1); // remove last typed char
    }

    // Parse numeric value
    let numericValue = parseFloat(rawValue.replace(',', '.'));

    // If number exceeds maxWeight, clamp it immediately
    if (!isNaN(numericValue) && numericValue > this.maxWeight()) {
      numericValue = this.maxWeight();
      input.value = numericValue.toString(); // show max value immediately
    } else {
      input.value = rawValue; // otherwise keep user input
    }

    // Clamp min value
    if (!isNaN(numericValue) && numericValue < this.minWeight()) {
      numericValue = this.minWeight();
    }

    // Round to 2 decimals
    if (!isNaN(numericValue)) {
      const roundedWeight = parseFloat(numericValue.toFixed(2));
      this.currentWeight.set(roundedWeight);
      this.weightChange.emit(roundedWeight);
      this.updateRulerForWeight(roundedWeight);
    }
  }

  private updateRulerForWeight(weight: number): void {
    // Calculate which tick index corresponds to this weight
    const weightFromMin = weight - this.minWeight();
    const tickIndex = Math.round(weightFromMin / this.step());

    // Calculate the pixel position of this tick
    const tickSpacing = 14; // 2px tick width + 12px gap
    const tickPosition = tickIndex * tickSpacing;

    // Center this tick in the container
    const containerWidth = this.rulerContainer()?.nativeElement.offsetWidth || 0;
    const offset = -tickPosition + containerWidth / 2;

    this.rulerOffset.set(offset);
  }

  // Generate tick marks for the ruler
  public getTicks(): number[] {
    const range = this.maxWeight() - this.minWeight();
    // Number of ticks = range / step + 1 (to include both endpoints)
    const tickCount = Math.floor(range / this.step()) + 1;
    const ticks: number[] = [];

    for (let i = 0; i < tickCount; i++) {
      ticks.push(i);
    }

    return ticks;
  }

  // Determine tick height based on position
  public getTickHeight(tick: number): string {
    const weightValue = tick;

    // Major tick
    if (weightValue % 10 === 0) {
      return '80px';
    }

    // Medium tick
    if (weightValue % 5 === 0) {
      return '50px';
    }

    // All other ticks
    return '20px';
  }

  public onConfirm(): void {
    this.weightChange.emit(this.currentWeight());
    void this.modalService.close(this.currentWeight());
  }
}
