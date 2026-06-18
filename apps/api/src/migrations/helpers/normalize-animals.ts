function normalizeAnimalType(doc: Record<string, unknown>): string {
  const animalType = doc.animalType as string | undefined;
  const livestockKind = doc.livestockKind as string | undefined;

  if (animalType === 'kucukbas') {
    return livestockKind === 'keci' ? 'keci' : 'koyun';
  }
  if (animalType === 'sigirlar') return 'sigirlar';
  if (
    animalType === 'koyun' ||
    animalType === 'keci' ||
    animalType === 'sigirlar'
  ) {
    return animalType;
  }
  return 'sigirlar';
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
