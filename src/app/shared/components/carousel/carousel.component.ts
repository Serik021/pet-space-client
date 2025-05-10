import {
  Component,
  HostListener,
  contentChildren,
  signal,
  input,
  computed,
  AfterContentInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { UrlTree } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { CarouselSlideComponent } from '@shared/components/carousel/carousel-slide/carousel-slide.component';

@Component({
  selector: 'app-carousel',
  templateUrl: './carousel.component.html',
  styleUrls: ['./carousel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('slideAnimation', [
      transition(':increment', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
      transition(':decrement', [
        style({ transform: 'translateX(-100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
    ]),
  ],
  imports: [NgTemplateOutlet],
})
export class CarouselComponent implements AfterContentInit {
  public slides = contentChildren(CarouselSlideComponent);
  public activeSlide = signal(0);
  public enableNavigationButtons = input<boolean>(false);
  public backNavigationLink = input<string | string[] | UrlTree | undefined>();
  public currentSlideComponent = computed(() => this.slides()[this.activeSlide()]);
  public currentSlideTemplate = computed(() => this.currentSlideComponent().templateRef());
  public slideIndexes = computed(() => Array.from({ length: this.slides().length }).map((_, i) => i));

  public touchStartX = 0;
  public touchEndX = 0;

  public ngAfterContentInit(): void {
    this.updateActiveStep();
  }

  public nextSlide(): void {
    const nextSlide = this.activeSlide() < this.slides().length - 1 ? this.activeSlide() + 1 : 0;
    this.activeSlide.set(nextSlide);
    this.updateActiveStep();
  }

  public prevSlide(): void {
    const prevStep = this.activeSlide() > 0 ? this.activeSlide() - 1 : this.slides().length - 1;
    this.activeSlide.set(prevStep);
    this.updateActiveStep();
  }

  private updateActiveStep(): void {
    this.slides().forEach((slideComponent, index) => slideComponent.setActiveState(index === this.activeSlide()));
  }

  public goToSlide(index: number): void {
    this.activeSlide.set(index);
    this.updateActiveStep();
  }

  @HostListener('touchstart', ['$event'])
  public onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
  }

  @HostListener('touchend', ['$event'])
  public onTouchEnd(event: TouchEvent): void {
    this.touchEndX = event.changedTouches[0].clientX;
    this.handleSwipe();
  }

  @HostListener('mousedown', ['$event'])
  public onMouseDown(event: MouseEvent): void {
    this.touchStartX = event.clientX;
  }

  @HostListener('mouseup', ['$event'])
  public onMouseUp(event: MouseEvent): void {
    this.touchEndX = event.clientX;
    this.handleSwipe();
  }

  private handleSwipe(): void {
    const swipeThreshold = 50; // Minimum distance to be considered a swipe
    const diff = this.touchEndX - this.touchStartX;

    if (Math.abs(diff) < swipeThreshold) {
      return; // Not a significant swipe
    }

    if (diff > 0) {
      this.prevSlide();
    } else {
      this.nextSlide();
    }
  }
}
