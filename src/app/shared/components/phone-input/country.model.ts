import type { MaskitoMask } from '@maskito/core/src/lib/types/mask';

export interface PhoneCountry {
  icon: string;
  title: string;
  countryCode: string;
  mask: MaskitoMask;
  placeholder: string;
}
