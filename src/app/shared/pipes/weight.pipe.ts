import { Pipe, PipeTransform } from '@angular/core';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';
import { MetricConverter } from '@shared/helpers/metric-converter';

@Pipe({
  name: 'weight',
})
export class WeightPipe implements PipeTransform {
  public transform(value: string, measurementUnit: MeasurementUnit = MeasurementUnit.Kg): string {
    if (measurementUnit === MeasurementUnit.Kg) {
      return value;
    }

    return MetricConverter.KgToLb(Number(value)).toString();
  }
}
