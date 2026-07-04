import type {
  DeviceProtocol,
  DeviceTargetType,
  PartnerStatus,
  FirmwareMode,
} from '@repo/types';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

export interface PartnerDeviceDefaults {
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

export interface Partner {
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
  status: PartnerStatus;
  apiKey: string;
  webhookUrl?: string;
  webhookSecret: string;
  deviceDefaults?: PartnerDeviceDefaults;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerListItem extends Partner {
  deviceCount: number;
}

export interface PartnerDetail {
  partner: Partner;
  devices: AdminDevice[];
}

export interface ApiKeyResult {
  apiKey: string;
  webhookSecret: string;
}

export interface AssignDevicesResult {
  assigned: number;
}
