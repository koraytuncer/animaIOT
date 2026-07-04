import type {
  DeviceProtocol,
  DeviceTargetType,
  FirmaStatus,
  FirmwareMode,
} from '@repo/types';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

export interface FirmaDeviceDefaults {
  protocol?: DeviceProtocol;
  targetType?: DeviceTargetType;
  targetEndpoint?: string;
  firmwareMode?: FirmwareMode;
  intervalSec?: number;
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };
}

export interface Firma {
  _id: string;
  name: string;
  email: string;
  phone: string;
  taxNumber?: string;
  taxOffice?: string;
  billingAddress?: string;
  contactName?: string;
  country?: string;
  countryCode?: string;
  cityId?: string;
  districtId?: string;
  /** @deprecated cityId/districtId kullanın */
  city?: string;
  /** Backend'de cityId/districtId'den hesaplanmış "Şehir / İlçe" gösterim metni. */
  locationLabel?: string;
  website?: string;
  status: FirmaStatus;
  apiKey: string;
  webhookUrl?: string;
  webhookSecret: string;
  deviceDefaults?: FirmaDeviceDefaults;
  createdAt: string;
  updatedAt: string;
}

export interface FirmaListItem extends Firma {
  deviceCount: number;
}

export interface FirmaDetail {
  firma: Firma;
  devices: AdminDevice[];
}

export interface ApiKeyResult {
  apiKey: string;
  webhookSecret: string;
}

export interface AssignDevicesResult {
  assigned: number;
}
