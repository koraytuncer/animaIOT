import { VirtualDevice } from './virtual-device.js';
import { loadDevices, saveDevices, DeviceState } from './state.js';

/**
 * Sanal cihaz filosunun bellek-içi yaşam döngüsü yöneticisi.
 * Hem CLI `run` komutu hem kontrol sunucusu (/sim/*) bunu kullanir — tek kaynak.
 */
export class FleetManager {
  private readonly devices = new Map<string, VirtualDevice>();

  constructor(private readonly timeScale: number = 1) {}

  /** devices.json'daki tüm cihazlari örnekler (henüz baslatmaz). */
  loadFromState(): void {
    const states = loadDevices();
    for (const d of states) {
      if (!this.devices.has(d.deviceCode)) {
        this.createInstance(d);
      }
    }
  }

  private createInstance(d: DeviceState): VirtualDevice {
    const vd = new VirtualDevice(
      d.deviceCode,
      d.deviceSecret,
      d.hardwareType,
      d.firmwareVersion,
      this.timeScale,
    );
    if (d.scenario) vd.setScenario(d.scenario);
    this.devices.set(d.deviceCode, vd);
    return vd;
  }

  /** Provision sonrasi yeni cihazlari filoya ekler (mevcutlari korur). */
  syncNewDevices(states: DeviceState[]): void {
    for (const d of states) {
      if (!this.devices.has(d.deviceCode)) {
        this.createInstance(d);
      }
    }
  }

  /** Verilen (yoksa tüm) cihazlari baslatir. */
  async start(deviceCodes?: string[]): Promise<void> {
    const targets = this.resolveTargets(deviceCodes);
    for (const vd of targets) {
      await vd.start();
      // Bootstrap isteklerini hafifçe yay
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  /** Verilen (yoksa tüm) cihazlari durdurur. */
  stop(deviceCodes?: string[]): void {
    for (const vd of this.resolveTargets(deviceCodes)) {
      vd.stop();
    }
  }

  /** Senaryoyu yalnizca bellekte uygular (dosyaya yazmaz — dosya-izleyici bunu kullanir). */
  applyScenario(deviceCode: string, scenario: string): boolean {
    const vd = this.devices.get(deviceCode);
    if (!vd) return false;
    vd.setScenario(scenario);
    return true;
  }

  /** Cihaz senaryosunu canli degistirir VE devices.json'a kalici yazar (kontrol sunucusu). */
  setScenario(deviceCode: string, scenario: string): boolean {
    if (!this.applyScenario(deviceCode, scenario)) return false;

    const states = loadDevices();
    const idx = states.findIndex((s) => s.deviceCode === deviceCode);
    if (idx !== -1) {
      states[idx].scenario = scenario;
      saveDevices(states);
    }
    return true;
  }

  /** Verilen cihazlari durdurur, filodan ve devices.json'dan siler. */
  remove(deviceCodes: string[]): void {
    for (const code of deviceCodes) {
      const vd = this.devices.get(code);
      if (vd) {
        vd.stop();
        this.devices.delete(code);
      }
    }
    const remaining = loadDevices().filter((s) => !deviceCodes.includes(s.deviceCode));
    saveDevices(remaining);
  }

  /** Tüm filoyu durdurur, bellekten ve devices.json'dan temizler. */
  clear(): void {
    this.stopAll();
    this.devices.clear();
    saveDevices([]);
  }

  /** Tüm cihazlarin anlik durumu (/sim/status). */
  status() {
    return Array.from(this.devices.values()).map((vd) => vd.getStatus());
  }

  stopAll(): void {
    for (const vd of this.devices.values()) vd.stop();
  }

  private resolveTargets(deviceCodes?: string[]): VirtualDevice[] {
    if (!deviceCodes || deviceCodes.length === 0) {
      return Array.from(this.devices.values());
    }
    return deviceCodes
      .map((code) => this.devices.get(code))
      .filter((vd): vd is VirtualDevice => vd !== undefined);
  }
}
