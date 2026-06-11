import { http } from '@/core/api/http';

export interface CreateAssignmentInput {
  deviceId: string;
  animalId: string;
}

export const assignmentsService = {
  create: async (input: CreateAssignmentInput): Promise<void> => {
    await http.post('/assignments', input);
  },
};
