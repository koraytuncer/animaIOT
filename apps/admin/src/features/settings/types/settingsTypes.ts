export interface SystemSettings {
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
