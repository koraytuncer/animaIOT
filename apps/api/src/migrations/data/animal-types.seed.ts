import * as fs from 'fs';
import * as path from 'path';

export interface BreedSeed {
  code: string;
  label: string;
}

export interface AnimalTypeSeed {
  code: string;
  label: string;
  breeds: BreedSeed[];
}

function loadBreeds(fileName: string): BreedSeed[] {
  const filePath = path.join(__dirname, fileName);
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as BreedSeed[];

  const seen = new Set<string>();
  return raw.filter((b) => {
    if (seen.has(b.code)) return false;
    seen.add(b.code);
    return true;
  });
}

export const ANIMAL_TYPE_SEED: AnimalTypeSeed[] = [
  {
    code: 'sigirlar',
    label: 'Sığırlar',
    breeds: loadBreeds('yenisigirlar.json'),
  },
  {
    code: 'koyun',
    label: 'Koyun',
    breeds: loadBreeds('yenikoyunlar.json'),
  },
  {
    code: 'keci',
    label: 'Keçi',
    breeds: loadBreeds('yenikeciler.json'),
  },
];
