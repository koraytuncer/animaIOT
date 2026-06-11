function normalizeAnimalType(doc: Record<string, unknown>): string {
  const animalType = doc.animalType as string | undefined;
  const livestockKind = doc.livestockKind as string | undefined;

  if (animalType === 'kucukbas') {
    return livestockKind === 'keci' ? 'keci' : 'koyun';
  }
  if (animalType === 'buyukbas') return 'buyukbas';
  if (
    animalType === 'koyun' ||
    animalType === 'keci' ||
    animalType === 'buyukbas'
  ) {
    return animalType;
  }
  return 'buyukbas';
}

export async function normalizeAnimals(db: import('mongoose').mongo.Db) {
  const animals = db.collection('animals');
  const cursor = animals.find({});
  let updated = 0;

  while (await cursor.hasNext()) {
    const doc = await cursor.next();
    if (!doc) break;

    await animals.updateOne(
      { _id: doc._id },
      {
        $set: {
          animalType: normalizeAnimalType(doc),
        },
        $unset: { livestockKind: '', species: '' },
      },
    );
    updated++;
  }

  console.log(`  → animals: ${updated} kayıt güncellendi`);
}
