import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'age',
})
export class AgePipe implements PipeTransform {
  /**
   * Calculates the age in years based on the provided date string.
   * @param {string} dateString - The date string in ISO format (e.g., "2023-04-22T19:37:00").
   * @returns {number} The calculated age in years.
   */
  public transform(dateString: string | Date | null): number {
    if (!dateString) {
      return 0;
    }

    const birthDate = new Date(dateString);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    // Adjust age if the birthday hasn't occurred yet this year
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }
}
