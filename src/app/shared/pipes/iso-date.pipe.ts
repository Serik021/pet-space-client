import { Pipe, PipeTransform } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';

@Pipe({
  name: 'isoDate',
  standalone: true,
})
export class IsoDatePipe implements PipeTransform {
  constructor(private i18nService: I18nService) {}

  public transform(value: string | Date, format: string = 'MMM d, y'): string {
    if (!value) return '';

    const date = typeof value === 'string' ? new Date(value) : value;

    if (isNaN(date.getTime())) return 'Invalid date';

    const options: Intl.DateTimeFormatOptions = this.getFormatOptions(format);

    return new Intl.DateTimeFormat(this.i18nService.localCode(), options).format(date);
  }

  private getFormatOptions(format: string): Intl.DateTimeFormatOptions {
    switch (format) {
      case 'fullDate':
        return { year: 'numeric', month: 'long', day: 'numeric' };
      case 'shortDate':
        return { year: 'numeric', month: 'numeric', day: 'numeric' };
      case 'long':
        return { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: true };
      case 'medium':
        return { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: true };
      case 'short':
        return { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false };
      default:
        return { year: 'numeric', month: 'short', day: 'numeric' };
    }
  }
}
