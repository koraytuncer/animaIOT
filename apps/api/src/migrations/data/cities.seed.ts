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
  code: string;
  label: string;
  districts: DistrictSeed[];
}

function loadRawCities(): RawCity[] {
  const filePath = path.join(__dirname, 'cities.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as RawCity[];
}

function toCitySeed(raw: RawCity): CitySeed {
  return {
    code: String(raw.value).padStart(2, '0'),
    label: raw.text,
    districts: raw.districts.map((district) => ({
      code: String(district.value),
      label: district.text,
    })),
  };
}

export const CITY_SEED: CitySeed[] = loadRawCities().map(toCitySeed);
