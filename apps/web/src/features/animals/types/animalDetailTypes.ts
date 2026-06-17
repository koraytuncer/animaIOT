import type { Animal } from './animalTypes';

export interface AnimalTelemetry {
  animalActivity: number;
  breedingActivity: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  updatedAt: string;
}

export interface AnimalDevice {
  deviceCode: string;
  battery: number;
  coverStatus: 'open' | 'closed';
  lastCommunication: string;
}

export interface AnimalHistoryPoint {
  date: string;
  bodyTemperature: number;
  heartRate: number;
  animalActivity: number;
}

export interface AnimalDetail {
  animal: Animal;
  telemetry: AnimalTelemetry;
  device: AnimalDevice;
  history: AnimalHistoryPoint[];
}
