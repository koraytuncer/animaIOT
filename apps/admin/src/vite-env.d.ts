/// <reference types="vite/client" />

/** vite.config.ts `define` ile gelen derleme zamani sabiti — simulator ekrani derlemeye dahil mi? */
declare const __SIMULATOR_ENABLED__: boolean;

interface ImportMetaEnv {
  /** Simulator ekranini production derlemesinde de acar (varsayilan: yalnizca dev) */
  readonly VITE_ENABLE_SIMULATOR?: string;
  /** Simulator kontrol sunucusu adresi (default: http://localhost:3005) */
  readonly VITE_SIM_CONTROL_URL?: string;
  /** Simulator kontrol sunucusu token (opsiyonel, SIM_CONTROL_TOKEN ile eslesir) */
  readonly VITE_SIM_CONTROL_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
