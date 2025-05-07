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
}
