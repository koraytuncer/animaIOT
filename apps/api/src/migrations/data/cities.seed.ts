import * as fs from 'fs';
import * as path from 'path';

interface RawDistrict {
  value: number;
  text: string;
}

interface RawCity {
  value: number;
  text: string;
  districts: RawDistrict[];
}

export interface DistrictSeed {
  code: string;
  label: string;
}

export interface CitySeed {
  countryCode: string;
  code: string;
  label: string;
  districts: DistrictSeed[];
}

const SOURCES = [
  { file: 'cities.json', countryCode: 'TR' },
  { file: 'cities-AZ.json', countryCode: 'AZ' },
  { file: 'cities-ES.json', countryCode: 'ES' },
  { file: 'cities-RU.json', countryCode: 'RU' },
  { file: 'cities-DE.json', countryCode: 'DE' },
];

function loadRawCities(fileName: string): RawCity[] {
  const filePath = path.join(__dirname, fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as RawCity[];
}

function toCitySeed(raw: RawCity, countryCode: string): CitySeed {
  return {
    countryCode,
    code: String(raw.value).padStart(2, '0'),
    label: raw.text,
    districts: raw.districts.map((district) => ({
      code: String(district.value),
      label: district.text,
    })),
  };
}

function loadAllCities(): CitySeed[] {
  const all: CitySeed[] = [];
  for (const source of SOURCES) {
    const raw = loadRawCities(source.file);
    all.push(...raw.map((city) => toCitySeed(city, source.countryCode)));
  }
  return all;
}

export const CITY_SEED: CitySeed[] = loadAllCities();

export function getCitySeedByCountry(countryCode: string): CitySeed[] {
  return CITY_SEED.filter((c) => c.countryCode === countryCode);
}
