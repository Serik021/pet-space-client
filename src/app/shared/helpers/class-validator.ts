import { ValidationError } from 'class-validator';

export function mapErrorListToString(errors: ValidationError[]): string {
  return errors.map(e => e.toString()).join('\n');
}
