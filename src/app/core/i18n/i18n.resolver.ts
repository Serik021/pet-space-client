import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { defaultIfEmpty, Observable } from 'rxjs';
import { I18nService } from '@core/i18n/i18n.service';

@Injectable({
  providedIn: 'root',
})
export class I18nResolver {
  constructor(private i18nService: I18nService) {}

  public resolve(
    route: ActivatedRouteSnapshot,
    _: RouterStateSnapshot
  ): Observable<readonly Record<string, string>[] | null> {
    this.i18nService.addSourceName(route.data['i18nSourceName']);
    return this.i18nService.loadTranslations().pipe(defaultIfEmpty(null));
  }
}
