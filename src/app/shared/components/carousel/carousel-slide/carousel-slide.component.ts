import { ChangeDetectionStrategy, Component, contentChild, Signal, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-carousel-slide',
  templateUrl: './carousel-slide.component.html',
  styleUrls: ['./carousel-slide.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselSlideComponent {
  public templateRef: Signal<TemplateRef<unknown> | null> = contentChild.required(TemplateRef, { read: TemplateRef });
}
