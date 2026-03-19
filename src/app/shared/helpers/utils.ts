import { format, toZonedTime } from 'date-fns-tz';
import { DeepPartial } from '@shared/models/utils';

export class Utils {
  public static delay(ms: number, cb?: () => void): Promise<void> {
    return new Promise(resolve =>
      setTimeout(() => {
        if (cb) {
          cb();
        }

        resolve();
      }, ms)
    );
  }

  public static isValueDefined(value: unknown | undefined | null): boolean {
    return value !== undefined && value !== null;
  }

  public static convertToZonedTime(inputDate: string): string {
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const date = new Date(inputDate);
    const zonedTime = toZonedTime(date, userTimeZone);
    return format(zonedTime, "yyyy-MM-dd'T'HH:mm:ssXXX", { timeZone: userTimeZone });
  }

  public static deepMerge<T>(target: T, source?: DeepPartial<T>): T {
    if (!source) {
      return target;
    }

    const output = { ...target };

    for (const key of Object.keys(source) as (keyof typeof source)[]) {
      const sourceValue = source[key];

      if (sourceValue === undefined) {
        continue;
      }

      const targetValue = output[key as keyof T];

      if (
        sourceValue &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === 'object'
      ) {
        output[key as keyof T] = Utils.deepMerge(targetValue, sourceValue as DeepPartial<typeof targetValue>);
      } else {
        output[key as keyof T] = sourceValue as T[keyof T];
      }
    }

    return output;
  }
}
