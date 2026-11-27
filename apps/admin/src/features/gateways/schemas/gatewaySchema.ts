import { z } from 'zod';

const isBlank = (value: unknown) =>
  value === undefined || value === null || value === '' || Number.isNaN(value);

const locationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  address: z.string().optional(),
});

const optionalLocationSchema = locationSchema.optional();

type LocationValue = z.infer<typeof locationSchema>;

/**
 * Formda konum alanları kayıtlı olduğu için boş bırakılsa da `{ lat: undefined, ... }`
 * gelir; tamamen boş konum "konum yok" sayılır (aksi halde opsiyonel konum kaydı engeller).
 */
function emptyLocationToUndefined(value: LocationValue | undefined): LocationValue | undefined {
  if (!value) return value;
  const addressBlank = !value.address?.trim();
  return isBlank(value.lat) && isBlank(value.lng) && addressBlank ? undefined : value;
}

export const gatewayCreateSchema = z.object({
  gatewayCode: z.string().trim().min(1, 'Gateway kodu zorunlu'),
  name: z.string().trim().min(1, 'Gateway adı zorunlu'),
  frequency: z.number().min(1, 'Frekans zorunlu'),
  // preprocess girdi tipini `unknown` yapar ve react-hook-form tiplerini bozar; çalışma zamanı
  // davranışı aynı kaldığı için tip, opsiyonel konum şeması olarak korunur.
  location: z.preprocess(
    emptyLocationToUndefined,
    optionalLocationSchema,
  ) as unknown as typeof optionalLocationSchema,
});

export type GatewayCreateInput = z.infer<typeof gatewayCreateSchema>;

export const gatewayUpdateSchema = gatewayCreateSchema.partial();

export type GatewayUpdateInput = z.infer<typeof gatewayUpdateSchema>;
