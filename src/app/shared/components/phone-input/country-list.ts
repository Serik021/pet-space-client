import { PhoneCountry } from '@shared/components/phone-input/country.model';

export const countries: PhoneCountry[] = [
  {
    icon: 'assets/flag-icons/us.svg',
    title: 'United States',
    countryCode: '+1',
    mask: ['+', '1', ' ', '(', /\d/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
    placeholder: '+1 (xxx) xxx-xxxx',
  },
  {
    icon: 'assets/flag-icons/ua.svg',
    title: 'Україна',
    countryCode: '+380',
    mask: ['+', '3', '8', '0', ' ', '(', /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, '-', /\d/, /\d/],
    placeholder: '+380 (xx) xxx-xx-xx',
  },
];

export const [defaultCountry] = countries;
