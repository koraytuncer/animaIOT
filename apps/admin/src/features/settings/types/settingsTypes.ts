export interface SystemSettings {
  defaultIntervalSec: number;
  alarmThresholds: {
    temperatureMin: number;
    temperatureMax: number;
    humidityMin: number;
    humidityMax: number;
    batteryMin: number;
  };
  maintenanceMode: boolean;
  maxDevicesPerFirm: number;
  sessionTimeoutMinutes: number;
}

export interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password?: string;
  fromAddress: string;
  fromName: string;
}
