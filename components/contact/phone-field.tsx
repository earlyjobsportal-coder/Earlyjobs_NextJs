"use client";

import { useEffect, useId, useState } from "react";
import AsyncSelect from "react-select/async";
import type { StylesConfig } from "react-select";

export type CountryCodeOption = {
  value: string;
  label: string;
  dialCode: string;
  name: string;
  flag: string;
};

type CountryRecord = {
  name?: string;
  flag?: string;
  alpha2Code?: string;
  callingCodes?: string[];
};

type CountriesResponse = {
  data?: CountryRecord[];
};

const fallbackCountryCodes: CountryCodeOption[] = [
  option("IN", "India", "+91"),
  option("US", "United States", "+1"),
  option("GB", "United Kingdom", "+44"),
  option("AE", "United Arab Emirates", "+971"),
  option("SG", "Singapore", "+65"),
  option("AU", "Australia", "+61"),
];

let defaultCountriesRequest: Promise<CountryCodeOption[]> | null = null;
let searchRequest = 0;

function option(code: string, name: string, dialCode: string): CountryCodeOption {
  return { value: code, label: dialCode, dialCode, name, flag: flagEmoji(code) };
}

function flagEmoji(iso: string) {
  if (!/^[A-Za-z]{2}$/.test(iso)) return "";
  return [...iso.toUpperCase()]
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join("");
}

function toCountryOption(country: CountryRecord): CountryCodeOption | null {
  const code = country.alpha2Code?.trim().toUpperCase() ?? "";
  const name = country.name?.trim() ?? "";
  const digits = (country.callingCodes ?? []).map((item) => item.replace(/\D/g, "")).find(Boolean) ?? "";
  if (!/^[A-Z]{2}$/.test(code) || !name || !digits) return null;
  return {
    value: code,
    label: `+${digits}`,
    dialCode: `+${digits}`,
    name,
    flag: country.flag || flagEmoji(code),
  };
}

async function fetchCountries(search?: string) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  else params.set("limit", "10");
  const response = await fetch(`/api/countries?${params}`);
  if (!response.ok) throw new Error("Country request failed");
  const body = (await response.json()) as CountriesResponse;
  return (body.data ?? [])
    .map(toCountryOption)
    .filter((country): country is CountryCodeOption => country !== null);
}

function loadDefaultCountries() {
  if (!defaultCountriesRequest) {
    defaultCountriesRequest = fetchCountries()
      .then((codes) => (codes.length ? codes : fallbackCountryCodes))
      .catch(() => {
        defaultCountriesRequest = null;
        return fallbackCountryCodes;
      });
  }
  return defaultCountriesRequest;
}

function loadCountryOptions(input: string) {
  const query = input.trim();
  if (!query) return loadDefaultCountries();

  const requestId = ++searchRequest;
  return new Promise<CountryCodeOption[]>((resolve) => {
    setTimeout(() => {
      if (requestId !== searchRequest) {
        resolve([]);
        return;
      }
      fetchCountries(query).then(resolve).catch(() => resolve([]));
    }, 300);
  });
}

const selectStyles: StylesConfig<CountryCodeOption, false> = {
  control: (base) => ({
    ...base,
    minHeight: 42,
    height: 42,
    border: "none",
    borderRadius: 12,
    backgroundColor: "transparent",
    boxShadow: "none",
    cursor: "pointer",
    fontSize: 14,
  }),
  valueContainer: (base) => ({ ...base, padding: "0 0 0 12px" }),
  singleValue: (base) => ({ ...base, margin: 0, color: "#171717" }),
  input: (base) => ({ ...base, margin: 0, padding: 0, color: "#171717" }),
  indicatorsContainer: (base) => ({ ...base, height: 42 }),
  dropdownIndicator: (base) => ({ ...base, color: "#737373", padding: "0 4px" }),
  indicatorSeparator: () => ({ display: "none" }),
  menuPortal: (base) => ({ ...base, zIndex: 80 }),
  menu: (base) => ({
    ...base,
    width: 260,
    borderRadius: 12,
    overflow: "hidden",
    border: "1px solid rgba(0,0,0,0.08)",
    boxShadow: "0 12px 32px rgba(23,23,23,0.08)",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: 13,
    cursor: "pointer",
    backgroundColor: state.isSelected ? "#ea6a4e" : state.isFocused ? "#f5f5f5" : "#fff",
    color: state.isSelected ? "#fff" : "#171717",
  }),
  noOptionsMessage: (base) => ({ ...base, fontSize: 13 }),
};

export function EnquiryPhoneField({
  id,
  country,
  phone,
  invalid,
  onCountryChange,
  onPhoneChange,
}: {
  id: string;
  country: string;
  phone: string;
  invalid?: boolean;
  onCountryChange: (country: string, dialCode: string) => void;
  onPhoneChange: (phone: string) => void;
}) {
  const instanceId = useId();
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [selected, setSelected] = useState<CountryCodeOption>(
    () => fallbackCountryCodes.find((item) => item.value === country) ?? option(country, country, "+91"),
  );

  useEffect(() => {
    setPortal(document.body);
  }, []);

  return (
    <div
      className={`mt-1.5 flex items-center rounded-xl border bg-[#fafafa] focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25 ${
        invalid ? "border-red-400" : "border-black/10"
      }`}
    >
      <div className="w-[7.75rem] shrink-0">
        <AsyncSelect<CountryCodeOption, false>
          instanceId={`${instanceId}-code`}
          inputId={`${id}-country`}
          aria-label="Country code"
          value={selected}
          defaultOptions
          cacheOptions
          loadOptions={loadCountryOptions}
          isSearchable
          placeholder="+91"
          styles={selectStyles}
          menuPortalTarget={portal}
          menuPosition="fixed"
          menuPlacement="auto"
          filterOption={() => true}
          onChange={(next) => {
            if (!next) return;
            setSelected(next);
            onCountryChange(next.value, next.dialCode);
          }}
          formatOptionLabel={(item, { context }) =>
            context === "menu" ? (
              <span className="flex items-center gap-2">
                <span aria-hidden className="w-5 shrink-0">
                  {item.flag}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className={item.value === selected?.value ? "text-white/80" : "text-neutral-400"}>
                  {item.dialCode}
                </span>
              </span>
            ) : (
              <span>
                <span aria-hidden>{item.flag} </span>
                {item.dialCode}
              </span>
            )
          }
        />
      </div>
      <span aria-hidden className="h-4 w-px shrink-0 bg-black/10" />
      <input
        id={id}
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="Phone number"
        maxLength={10}
        pattern="[0-9]*"
        value={phone}
        aria-invalid={invalid || undefined}
        onChange={(event) => onPhoneChange(event.target.value.replace(/\D/g, "").slice(0, 10))}
        className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
      />
    </div>
  );
}
