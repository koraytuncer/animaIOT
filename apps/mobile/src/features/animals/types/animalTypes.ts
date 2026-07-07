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
}
