/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Simulator kontrol sunucusu adresi (default: http://localhost:3005) */
  readonly VITE_SIM_CONTROL_URL?: string;
  /** Simulator kontrol sunucusu token (opsiyonel, SIM_CONTROL_TOKEN ile eslesir) */
  readonly VITE_SIM_CONTROL_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
