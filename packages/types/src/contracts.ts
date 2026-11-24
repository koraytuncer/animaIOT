import type { AnimalStatus } from './enums';

/** Backend tüm yanıtları bu zarfla döner — @repo/http ile senkron. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/** MongoDB belge kimliği ile temel varlık. */
export interface MongoEntity {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Çiftçi paneli hayvan özeti — API animals modülü ile hizalı. */
export interface Animal extends MongoEntity {
  earTag: string;
  name?: string;
  gender: string;
  animalType: string;
  breed: string;
  birthDate?: string;
  status: AnimalStatus;
  farmId: string;
}

