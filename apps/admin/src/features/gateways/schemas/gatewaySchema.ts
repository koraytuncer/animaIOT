import { z } from 'zod';

export const gatewayCreateSchema = z.object({
  gatewayCode: z.string().trim().min(1, 'Gateway kodu zorunlu'),
  name: z.string().trim().min(1, 'Gateway adı zorunlu'),
  frequency: z.number().min(1, 'Frekans zorunlu'),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
      address: z.string().optional(),
    })
    .optional(),
});

export type GatewayCreateInput = z.infer<typeof gatewayCreateSchema>;

export const gatewayUpdateSchema = gatewayCreateSchema.partial();

export type GatewayUpdateInput = z.infer<typeof gatewayUpdateSchema>;
