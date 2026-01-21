import { ChangeDetectionStrategy, Component, computed, effect, input, OnDestroy, output, signal } from '@angular/core';

export interface TimerConfig {
  minutes?: number;
  seconds?: number;
}

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerComponent implements OnDestroy {
  public config = input.required<TimerConfig>();
  public timerStopped = output<void>();

  private remaining = signal(0);
  private frameId: number | null = null;
  private lastTimestamp = 0;

  public formatted = computed(() => {
    const sec = this.remaining();
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  });

  constructor() {
    effect(() => {
      const cfg = this.config();
      const totalSeconds = this.calcTotalSeconds(cfg);

      this.remaining.set(totalSeconds);
      this.start();
    });
  }

  private calcTotalSeconds(cfg: TimerConfig): number {
    return (cfg.minutes ?? 0) * 60 + (cfg.seconds ?? 0);
  }

  private start(): void {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
    }

    this.lastTimestamp = performance.now();
    this.tick();
  }

  private tick(timestamp?: number): void {
    if (!timestamp) timestamp = performance.now();

    const delta = (timestamp - this.lastTimestamp) / 1000;

    if (delta >= 1) {
      this.lastTimestamp = timestamp;

      const newValue = this.remaining() - 1;
      this.remaining.set(newValue);

      if (newValue <= 0) {
        this.timerStopped.emit();
        return;
      }
    }

    this.frameId = requestAnimationFrame(this.tick.bind(this));
  }

  public ngOnDestroy(): void {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
    }
  }
}
