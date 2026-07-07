import type { AnimalStatus } from '@repo/types';

export type { AnimalStatus };

export interface Animal {
  _id: string;
  farmId: string;
  earTag: string;
  name?: string;
  gender: string;
  animalType: string;
  breed: string;
  birthDate?: string;
  status: AnimalStatus;
  createdAt?: string;
  updatedAt?: string;
}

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
