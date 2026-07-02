export class Logger {
  constructor(private readonly prefix?: string) {}

  log(message: string, ...args: any[]) {
    const time = new Date().toISOString();
    const pfx = this.prefix ? `[${this.prefix}] ` : '';
    console.log(`${time} - INFO - ${pfx}${message}`, ...args);
  }

  error(message: string, ...args: any[]) {
    const time = new Date().toISOString();
    const pfx = this.prefix ? `[${this.prefix}] ` : '';
    console.error(`${time} - ERROR - ${pfx}${message}`, ...args);
  }

  warn(message: string, ...args: any[]) {
    const time = new Date().toISOString();
    const pfx = this.prefix ? `[${this.prefix}] ` : '';
    console.warn(`${time} - WARN - ${pfx}${message}`, ...args);
  }

  debug(message: string, ...args: any[]) {
    const time = new Date().toISOString();
    const pfx = this.prefix ? `[${this.prefix}] ` : '';
    console.log(`${time} - DEBUG - ${pfx}${message}`, ...args);
  }
}
