import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Silent refresh sonrası tekrar deneme döngüsünü engellemek için iç bayrak. */
    _retry?: boolean;
  }
}
