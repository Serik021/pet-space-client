import { HttpParams } from '@angular/common/http';

export function buildQueryParams<T extends object>(queryParamsObject: T): HttpParams {
  let params = new HttpParams();

  for (const key in queryParamsObject) {
    if (Object.prototype.hasOwnProperty.call(queryParamsObject, key)) {
      const value = queryParamsObject[key];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    }
  }

  return params;
}
