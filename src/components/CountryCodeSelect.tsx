'use client';

import { useId, useMemo } from 'react';
import en from 'react-phone-number-input/locale/en.json';
import { getCountries, getCountryCallingCode, type Country } from 'react-phone-number-input';
import CustomDropdown from '@/components/CustomDropdown';

type CountryCodeSelectProps = {
  value: Country | undefined;
  onChange: (country: Country | undefined) => void;
  disabled?: boolean;
  id?: string;
  menuPlacement?: 'auto' | 'bottom';
  searchInputVisible?: boolean;
  searchMatchMode?: 'contains' | 'startsWith';
};

export function getDialCodeFromCountry(country: Country | undefined): string {
  if (!country) return '';
  try {
    return `+${getCountryCallingCode(country)}`;
  } catch {
    return '';
  }
}

export default function CountryCodeSelect({
  value,
  onChange,
  disabled,
  id,
  menuPlacement,
  searchInputVisible = false,
  searchMatchMode = 'contains',
}: CountryCodeSelectProps) {
  const generatedId = useId();
  const dropdownId = id ?? generatedId;
  const options = useMemo(
    () =>
      getCountries()
        .map((country: Country) => {
          const dialCode = getDialCodeFromCountry(country);
          const label = (en as Record<string, string>)[country] ?? country;
          return {
            country,
            dialCode,
            countryLabel: label,
            label: `${label} (${dialCode})`,
          };
        })
        .sort((first, second) =>
          first.countryLabel.localeCompare(second.countryLabel, undefined, {
            sensitivity: 'base',
          }),
        ),
    [],
  );

  return (
    <CustomDropdown
      id={dropdownId}
      ariaLabel="Select country code"
      className="custom-dropdown-countryCode"
      searchable
      searchInputVisible={searchInputVisible}
      searchMatchMode={searchMatchMode}
      searchPlaceholder="Search country or calling code"
      searchAriaLabel="Search country or calling code"
      value={value ?? ''}
      options={options.map(({ country, label }) => ({ value: country, label }))}
      placeholder="Select country code"
      menuPlacement={menuPlacement}
      disabled={disabled}
      onChange={(nextCountry) =>
        onChange(options.find(({ country }) => country === nextCountry)?.country)
      }
    />
  );
}
