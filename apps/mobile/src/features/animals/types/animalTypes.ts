export type AnimalStatus = 'active' | 'sick' | 'sold' | 'dead';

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
