import { z } from 'zod';

export const deviceSchema = z.object({
  deviceCode: z.string().min(1, 'Cihaz kodu zorunlu'),
  firmwareVersion: z.string().optional(),
});

export const assignmentSchema = z.object({
  animalId: z.string().min(1, 'Hayvan seçin'),
});

export type DeviceFormValues = z.infer<typeof deviceSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
