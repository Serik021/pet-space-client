import { ValidationError } from 'class-validator';

export function validationErrorListToString(errors: ValidationError[]): string {
  return errors
    .map(error => {
      const constraints = error.constraints ? Object.values(error.constraints).join(', ') : 'Unknown validation error';
      return `${error.property}: ${constraints}`;
    })
    .join('; ');
}
