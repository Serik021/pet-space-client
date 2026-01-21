import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatDistanceStrict } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { I18nService } from '@core/i18n/i18n.service';
import { dateFnsLocalisation } from '@shared/enums/locale-code';

@Pipe({
  name: 'timeAgo',
})
export class TimeAgoPipe implements PipeTransform {
  private i18nService = inject(I18nService);

  private localCode = this.i18nService.localCode;

  public transform(value: Date | string | number | undefined): string {
    if (!value) return '';

    const dateFnsLocale = dateFnsLocalisation[this.localCode()] || enUS; // Fallback to enUS

    return formatDistanceStrict(new Date(value), new Date(), {
      addSuffix: false,
      locale: dateFnsLocale,
    });
  }
}
