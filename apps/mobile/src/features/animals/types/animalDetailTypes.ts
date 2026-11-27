import type { Animal } from './animalTypes';

export interface AnimalTelemetry {
  animalActivity: number;
  rumination: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  /** Canlı akış ve son okuma — cihaz bölümü pil/kapak için kullanır. */
  battery?: number;
  coverOpen?: boolean;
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
  animalActivity: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  rumination: number;
}

export interface AnimalDetail {
  animal: Animal;
  telemetry: AnimalTelemetry | null;
  device: AnimalDevice | null;
}
