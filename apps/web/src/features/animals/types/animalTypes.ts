import type { Animal, AnimalStatus } from '@repo/types';

export type { Animal, AnimalStatus };

export interface AnimalTelemetry {
  animalActivity: number;
  rumination: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  updatedAt: string;
}

export interface AnimalDetail {
  animal: Animal;
  telemetry: AnimalTelemetry | null;
  device: {
    deviceCode: string;
    battery: number;
    coverStatus: 'open' | 'closed';
    lastCommunication: string;
  } | null;
}
