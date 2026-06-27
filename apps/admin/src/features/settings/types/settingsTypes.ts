export interface SystemSettings {
  alarmThresholds: {
    temperatureMin: number;
    temperatureMax: number;
    humidityMin: number;
    humidityMax: number;
    batteryMin: number;
  };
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
