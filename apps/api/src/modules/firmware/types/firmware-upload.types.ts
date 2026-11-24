/** Multer disk storage ile gelen firmware dosyasi (icerik `path`teki gecici dosyadadir). */
export interface FirmwareUploadFile {
  originalname: string;
  size: number;
  /** Isletim sistemi gecici dizinindeki dosya yolu. */
  path: string;
}
