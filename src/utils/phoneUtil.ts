/**
 * Utility functions for phone number handling in South Africa and Nigeria
 */
export class PhoneUtils {
  // South African mobile network prefixes
  private static readonly SA_NETWORKS: Record<string, string[]> = {
    Vodacom: ['60', '61', '62', '63', '64', '65', '66', '67', '68', '69'],
    MTN: ['71', '72', '73', '74', '76', '78', '79'],
    'Cell C': ['81', '82', '83', '84'],
    'Telkom Mobile': ['85', '86', '87'],
  };

  // Nigerian mobile network prefixes
  private static readonly NG_NETWORKS: Record<string, string[]> = {
    MTN: ['0803', '0806', '0813', '0816', '0810', '0814', '0903', '0906', '0913', '0916'],
    Airtel: ['0802', '0808', '0812', '0701', '0708', '0902', '0907', '0901', '0904', '0912'],
    Glo: ['0805', '0807', '0815', '0811', '0905', '0915'],
    '9mobile': ['0809', '0817', '0818', '0908', '0909'],
  };

  // Country phone codes
  private static readonly COUNTRY_CODES: Record<'ZA' | 'NG', string> = {
    ZA: '+27',
    NG: '+234',
  };

  /**
   * Cleans a phone number by removing all non-digit characters except +
   */
  static cleanPhoneNumber(phoneNumber: string): string {
    return phoneNumber.replace(/[^\d+]/g, '');
  }

  /**
   * Formats a phone number for a specific country
   */
  static formatForCountry(phoneNumber: string, countryCode: 'ZA' | 'NG'): string {
    const cleaned = this.cleanPhoneNumber(phoneNumber);
    const countryPhoneCode = this.COUNTRY_CODES[countryCode];

    // If already formatted correctly
    if (cleaned.startsWith(countryPhoneCode)) return cleaned;

    // If country code exists but without +
    if (cleaned.startsWith(countryPhoneCode.slice(1))) return `+${cleaned}`;

    // Normalize leading zero
    const localNumber = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
    return `${countryPhoneCode}${localNumber}`;
  }

  static formatForSouthAfrica(phoneNumber: string) {
    return this.formatForCountry(phoneNumber, 'ZA');
  }

  static formatForNigeria(phoneNumber: string) {
    return this.formatForCountry(phoneNumber, 'NG');
  }

  /**
   * Validates if a phone number is valid for a specific country
   */
  static isValidMobileForCountry(phoneNumber: string, countryCode: 'ZA' | 'NG'): boolean {
    const cleaned = this.cleanPhoneNumber(phoneNumber);
    const countryPhoneCode = this.COUNTRY_CODES[countryCode];

    if (!countryPhoneCode) return false;

    // Strip country code
    let localNumber = cleaned;
    if (cleaned.startsWith(countryPhoneCode)) {
      localNumber = cleaned.slice(countryPhoneCode.length);
    } else if (cleaned.startsWith(countryPhoneCode.slice(1))) {
      localNumber = cleaned.slice(countryPhoneCode.length - 1);
    } else if (cleaned.startsWith('0')) {
      localNumber = cleaned.slice(1);
    }

    if (countryCode === 'ZA') {
      return localNumber.length === 9 &&
        Object.values(this.SA_NETWORKS).flat().includes(localNumber.slice(0, 2));
    }

    if (countryCode === 'NG') {
      const prefix = `0${localNumber.slice(0, 3)}`;
      return localNumber.length === 10 &&
        Object.values(this.NG_NETWORKS).flat().some(p => prefix.startsWith(p));
    }

    return false;
  }

  static isValidSouthAfricanMobile(phoneNumber: string) {
    return this.isValidMobileForCountry(phoneNumber, 'ZA');
  }

  static isValidNigerianMobile(phoneNumber: string) {
    return this.isValidMobileForCountry(phoneNumber, 'NG');
  }

  /**
   * Normalizes a phone number to local format (e.g., 0xxxxxxxxx)
   */
  static normalizeToLocal(phoneNumber: string): string {
    let cleanNumber = phoneNumber.replace(/\D/g, '');
    if (cleanNumber.startsWith('27')) cleanNumber = cleanNumber.slice(2);
    if (!cleanNumber.startsWith('0')) cleanNumber = `0${cleanNumber}`;
    return cleanNumber;
  }

  /**
   * Formats phone number for display
   */
  static formatForDisplay(phoneNumber: string): string {
    const formatted = this.formatForSouthAfrica(phoneNumber);
    return formatted.startsWith('+27') && formatted.length === 12
      ? `${formatted.slice(0, 3)} ${formatted.slice(3, 5)} ${formatted.slice(5, 8)} ${formatted.slice(8)}`
      : formatted;
  }

  /**
   * Gets the network provider for a phone number based on country
   */
  static getNetworkProviderForCountry(phoneNumber: string, countryCode: 'ZA' | 'NG'): string {
    const cleaned = this.cleanPhoneNumber(phoneNumber);
    const countryPhoneCode = this.COUNTRY_CODES[countryCode];

    if (!countryPhoneCode) return 'Unknown';

    // Strip country code
    let localNumber = cleaned;
    if (cleaned.startsWith(countryPhoneCode)) {
      localNumber = cleaned.slice(countryPhoneCode.length);
    } else if (cleaned.startsWith(countryPhoneCode.slice(1))) {
      localNumber = cleaned.slice(countryPhoneCode.length - 1);
    } else if (cleaned.startsWith('0')) {
      localNumber = cleaned.slice(1);
    }

    if (countryCode === 'ZA' && localNumber.length >= 2) {
      const prefix = localNumber.slice(0, 2);
      for (const [network, prefixes] of Object.entries(this.SA_NETWORKS)) {
        if (prefixes.includes(prefix)) return network;
      }
    }

    if (countryCode === 'NG' && localNumber.length >= 3) {
      const prefix = `0${localNumber.slice(0, 3)}`;
      for (const [network, prefixes] of Object.entries(this.NG_NETWORKS)) {
        if (prefixes.includes(prefix)) return network;
      }
    }

    return 'Unknown';
  }

  static getNetworkProvider(phoneNumber: string) {
    return this.getNetworkProviderForCountry(phoneNumber, 'ZA');
  }
}
