import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Merkezi interceptor başarı toast'unu atlar (ör. login rol kontrolü). */
    skipSuccessToast?: boolean;
  }
}
