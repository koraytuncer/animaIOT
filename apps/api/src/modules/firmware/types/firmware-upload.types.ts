/** Multer memory storage ile gelen firmware dosyasi. */
export interface FirmwareUploadFile {
  originalname: string;
  size: number;
  buffer: Buffer;
}
