import {
  AnimalStatus,
  DeviceStatus,
  FirmwareUpdateStatus,
  GatewayStatus,
  PartnerStatus,
  TicketStatus,
  TicketPriority,
  WebhookDeliveryStatus,
} from '@repo/types';

export type SoftBadgeStyle = { badge: string; dot?: string };

export type StatusBadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

export const TICKET_STATUS_BADGE_VARIANT: Record<TicketStatus, StatusBadgeVariant> = {
  [TicketStatus.Open]: 'destructive',
  [TicketStatus.InProgress]: 'default',
  [TicketStatus.Resolved]: 'secondary',
  [TicketStatus.Closed]: 'outline',
};

export const ANIMAL_STATUS_SOFT_BADGE: Record<AnimalStatus, SoftBadgeStyle> = {
  [AnimalStatus.Active]: {
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  [AnimalStatus.Sick]: {
    badge: 'border-destructive/30 bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  [AnimalStatus.Sold]: {
    badge: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
  [AnimalStatus.Dead]: {
    badge: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

export const TICKET_PRIORITY_BADGE_VARIANT: Record<
  TicketPriority,
  StatusBadgeVariant
> = {
  [TicketPriority.Low]: 'outline',
  [TicketPriority.Normal]: 'secondary',
  [TicketPriority.High]: 'destructive',
};

export const ANIMAL_STATUS_BADGE_VARIANT: Record<
  AnimalStatus,
  'default' | 'destructive' | 'secondary'
> = {
  [AnimalStatus.Active]: 'default',
  [AnimalStatus.Sick]: 'destructive',
  [AnimalStatus.Sold]: 'secondary',
  [AnimalStatus.Dead]: 'secondary',
};

export const DEVICE_STATUS_SOFT_BADGE: Record<DeviceStatus, SoftBadgeStyle> = {
  [DeviceStatus.Online]: {
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  [DeviceStatus.Offline]: {
    badge: 'border-destructive/30 bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  [DeviceStatus.Unknown]: {
    badge: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

export const FIRMWARE_UPDATE_STATUS_SOFT_BADGE: Record<FirmwareUpdateStatus, SoftBadgeStyle> = {
  [FirmwareUpdateStatus.Pending]: { badge: 'border-warning/30 bg-warning/10 text-warning' },
  [FirmwareUpdateStatus.InProgress]: { badge: 'border-info/30 bg-info/10 text-info' },
  [FirmwareUpdateStatus.Success]: { badge: 'border-success/30 bg-success/10 text-success' },
  [FirmwareUpdateStatus.Failed]: { badge: 'border-destructive/30 bg-destructive/10 text-destructive' },
  [FirmwareUpdateStatus.Cancelled]: { badge: 'border-border bg-muted text-muted-foreground' },
};

export const GATEWAY_STATUS_SOFT_BADGE: Record<GatewayStatus, SoftBadgeStyle> = {
  [GatewayStatus.Online]: {
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  [GatewayStatus.Offline]: {
    badge: 'border-destructive/30 bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  [GatewayStatus.Maintenance]: {
    badge: 'border-warning/30 bg-warning/10 text-warning',
    dot: 'bg-warning',
  },
};

export const WEBHOOK_DELIVERY_STATUS_SOFT_BADGE: Record<WebhookDeliveryStatus, SoftBadgeStyle> = {
  [WebhookDeliveryStatus.Success]: { badge: 'border-success/30 bg-success/10 text-success' },
  [WebhookDeliveryStatus.Failed]: { badge: 'border-destructive/30 bg-destructive/10 text-destructive' },
  [WebhookDeliveryStatus.Pending]: { badge: 'border-warning/30 bg-warning/10 text-warning' },
};

export const PARTNER_STATUS_SOFT_BADGE: Record<PartnerStatus, SoftBadgeStyle> = {
  [PartnerStatus.Pending]: { badge: 'border-warning/30 bg-warning/10 text-warning' },
  [PartnerStatus.Active]: { badge: 'border-success/30 bg-success/10 text-success' },
  [PartnerStatus.Suspended]: { badge: 'border-destructive/30 bg-destructive/10 text-destructive' },
};
