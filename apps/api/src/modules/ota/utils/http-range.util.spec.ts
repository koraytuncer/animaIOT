import { parseRangeHeader } from './http-range.util';

describe('parseRangeHeader', () => {
  const size = 1000;

  it('baslik yoksa undefined (tum dosya)', () => {
    expect(parseRangeHeader(undefined, size)).toBeUndefined();
    expect(parseRangeHeader('', size)).toBeUndefined();
  });

  it('acik uclu araligi dosya sonuna kadar cozer', () => {
    expect(parseRangeHeader('bytes=200-', size)).toEqual({ start: 200, end: 999 });
  });

  it('kapali araligi cozer ve sonu dosya boyutuna kirpar', () => {
    expect(parseRangeHeader('bytes=0-99', size)).toEqual({ start: 0, end: 99 });
    expect(parseRangeHeader('bytes=900-5000', size)).toEqual({ start: 900, end: 999 });
  });

  it('sonek araligini (son N bayt) cozer', () => {
    expect(parseRangeHeader('bytes=-100', size)).toEqual({ start: 900, end: 999 });
    expect(parseRangeHeader('bytes=-5000', size)).toEqual({ start: 0, end: 999 });
  });

  it.each([
    'bytes=1000-',
    'bytes=500-100',
    'bytes=-',
    'bytes=-0',
    'bytes=0-1,5-9',
    'items=0-10',
    'bytes=abc-def',
  ])('%s karsilanamaz → null', (header) => {
    expect(parseRangeHeader(header, size)).toBeNull();
  });

  it('bos dosyada her aralik gecersizdir', () => {
    expect(parseRangeHeader('bytes=0-', 0)).toBeNull();
  });
});
