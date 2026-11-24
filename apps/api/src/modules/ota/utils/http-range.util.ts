export interface ParsedRange {
  /** Dahil — ilk bayt. */
  start: number;
  /** Dahil — son bayt. */
  end: number;
}

/**
 * HTTP Range basligini (tek aralik, `bytes=`) cozer.
 * @returns
 *  - `undefined`: baslik yok → tum dosya (200)
 *  - `null`: gecersiz / karsilanamaz aralik (416)
 *  - aralik: kismi icerik (206)
 * Coklu aralik (`bytes=0-1,5-9`) desteklenmez → null.
 */
export function parseRangeHeader(
  header: string | undefined,
  size: number,
): ParsedRange | null | undefined {
  if (header === undefined || header === '') return undefined;

  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || size <= 0) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return null;

  let start: number;
  let end: number;
  if (rawStart === '') {
    // Sonek araligi: son N bayt
    const suffix = Number(rawEnd);
    if (suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === '' ? size - 1 : Math.min(Number(rawEnd), size - 1);
  }

  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return null;
  if (start >= size || start > end) return null;
  return { start, end };
}
