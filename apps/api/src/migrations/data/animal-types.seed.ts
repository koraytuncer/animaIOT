export interface BreedSeed {
  code: string;
  label: string;
}

export interface AnimalTypeSeed {
  code: string;
  label: string;
  breeds: BreedSeed[];
}

export const ANIMAL_TYPE_SEED: AnimalTypeSeed[] = [
  {
    code: 'buyukbas',
    label: 'Büyükbaş',
    breeds: [
      { code: 'holstein', label: 'Holstein' },
      { code: 'jersey', label: 'Jersey' },
      { code: 'brown_swiss', label: 'Brown Swiss' },
      { code: 'simmental', label: 'Simmental' },
      { code: 'angus', label: 'Angus' },
      { code: 'hereford', label: 'Hereford' },
      { code: 'limousin', label: 'Limousin' },
      { code: 'charolais', label: 'Charolais' },
      { code: 'gelbvieh', label: 'Gelbvieh' },
      { code: 'ayrshire', label: 'Ayrshire' },
      { code: 'shorthorn', label: 'Shorthorn' },
      { code: 'montbeliarde', label: 'Montbéliarde' },
      { code: 'brahman', label: 'Brahman' },
      { code: 'belgian_blue', label: 'Belgian Blue' },
      { code: 'simmental_fleckvieh', label: 'Simmental Fleckvieh' },
      { code: 'salers', label: 'Salers' },
      { code: 'devon', label: 'Devon' },
      { code: 'galloway', label: 'Galloway' },
      { code: 'wagyu', label: 'Wagyu' },
    ],
  },
  {
    code: 'koyun',
    label: 'Koyun',
    breeds: [
      { code: 'merinos', label: 'Merinos' },
      { code: 'akkaraman', label: 'Akkaraman' },
      { code: 'morkaraman', label: 'Morkaraman' },
      { code: 'kivircik', label: 'Kıvırcık' },
      { code: 'ivesi_awassi', label: 'İvesi (Awassi)' },
      { code: 'sakiz', label: 'Sakız' },
      { code: 'daglic', label: 'Dağlıç' },
      { code: 'tuj', label: 'Tuj' },
      { code: 'karayaka', label: 'Karayaka' },
      { code: 'hemsin', label: 'Hemşin' },
      { code: 'gokceada', label: 'Gökçeada' },
      { code: 'karacabey_merinosu', label: 'Karacabey Merinosu' },
      { code: 'chios', label: 'Chios (Sakız ırkı varyantı)' },
      { code: 'dorset', label: 'Dorset' },
      { code: 'suffolk', label: 'Suffolk' },
      { code: 'hampshire', label: 'Hampshire' },
      { code: 'texel', label: 'Texel' },
      { code: 'romanov', label: 'Romanov' },
      { code: 'lacaune', label: 'Lacaune' },
      { code: 'ile_de_france', label: 'Ile de France' },
    ],
  },
  {
    code: 'keci',
    label: 'Keçi',
    breeds: [
      { code: 'saanen', label: 'Saanen' },
      { code: 'alpine', label: 'Alpine' },
      { code: 'boer', label: 'Boer' },
      { code: 'kil_kecisi', label: 'Kıl Keçisi (Anadolu Keçisi)' },
      { code: 'angora', label: 'Angora (Tiftik Keçisi)' },
      { code: 'maltese', label: 'Maltese' },
      { code: 'damascus', label: 'Damascus (Şam Keçisi)' },
      { code: 'nubian', label: 'Nubian (Anglo-Nubian)' },
      { code: 'toggenburg', label: 'Toggenburg' },
      { code: 'oberhasli', label: 'Oberhasli' },
      { code: 'kiko', label: 'Kiko' },
      { code: 'jamnapari', label: 'Jamnapari' },
      { code: 'beetal', label: 'Beetal' },
      { code: 'west_african_dwarf', label: 'West African Dwarf' },
      { code: 'la_mancha', label: 'La Mancha' },
      { code: 'pygmy_goat', label: 'Pygmy Goat' },
      { code: 'savanna', label: 'Savanna' },
      { code: 'spanish_goat', label: 'Spanish Goat' },
    ],
  },
];
