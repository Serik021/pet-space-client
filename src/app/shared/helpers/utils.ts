import { format, toZonedTime } from 'date-fns-tz';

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
}
