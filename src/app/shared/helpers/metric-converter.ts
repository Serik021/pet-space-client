export class MetricConverter {
  public static KG_TO_LB = 2.20462;

  private static kgToLbNative(value: number): number {
    return value * MetricConverter.KG_TO_LB;
  }

  private static lbToKgNative(value: number): number {
    return value / MetricConverter.KG_TO_LB;
  }

  public static KgToLb(value: number): number {
    return Math.floor((MetricConverter.kgToLbNative(value) + 0.04) * 10) / 10;
  }

  public static LbToKg(value: number): number {
    return Math.floor((MetricConverter.lbToKgNative(value) + 0.05) * 10) / 10;
  }
}
