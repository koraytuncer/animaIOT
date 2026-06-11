import { z } from 'zod';

export const deviceStatuses = ['online', 'offline', 'unknown'] as const;

export const deviceCreateSchema = z.object({
  farmId: z.string().min(1, 'Çiftlik seçin'),
  deviceCode: z.string().min(1, 'Cihaz kodu zorunlu'),
  firmwareVersion: z.string().optional(),
  status: z.enum(deviceStatuses).optional(),
});

export const deviceUpdateSchema = z.object({
  farmId: z.string().min(1, 'Çiftlik seçin'),
  firmwareVersion: z.string().optional(),
  status: z.enum(deviceStatuses).optional(),
});

export const assignmentSchema = z.object({
  animalId: z.string().min(1, 'Hayvan seçin'),
});

export type DeviceCreateValues = z.infer<typeof deviceCreateSchema>;
export type DeviceUpdateValues = z.infer<typeof deviceUpdateSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
