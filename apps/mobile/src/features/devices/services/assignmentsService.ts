import { http } from '@/api/http';

export interface CreateAssignmentInput {
  deviceId: string;
  animalId: string;
}

export interface ActiveAssignment {
  _id: string;
  animalId: string;
  deviceId: string;
  startDate: string;
  endDate: string | null;
}

export const assignmentsService = {
  create: async (input: CreateAssignmentInput): Promise<void> => {
    await http.post('/assignments', input);
  },

  getActive: async (signal?: AbortSignal): Promise<ActiveAssignment[]> => {
    const { data } = await http.get<ActiveAssignment[]>('/assignments/active', { signal });
    return data;
  },

  end: async (id: string): Promise<void> => {
    await http.put(`/assignments/${id}/end`);
  },
};
