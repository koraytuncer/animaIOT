import type { Migration } from '../runner';

export const farmLocationToObjectId: Migration = {
  name: '20260617120000-farm-location-to-objectid',
  async up(db) {
    const farms = db.collection('farms');
    const cities = db.collection('cities');

    const cityDocs = await cities.find({}).toArray();
    const cityByCode = new Map(
      cityDocs.map((c) => [c.code, c]),
    );

    const allFarms = await farms.find({ cityCode: { $exists: true } }).toArray();
    let converted = 0;

    for (const farm of allFarms) {
      const cityDoc = cityByCode.get(farm.cityCode);
      if (!cityDoc) {
        console.warn(
          `  → UYARI: "${farm.name}" çiftliği için cityCode="${farm.cityCode}" eşleşmedi, atlanıyor`,
        );
        continue;
      }

      const update: Record<string, unknown> = {
        cityId: cityDoc._id,
      };

      if (farm.districtCode) {
        const district = (cityDoc.districts as { _id: unknown; code: string }[])
          .find((d) => d.code === farm.districtCode);
        if (district) {
          update.districtId = district._id;
        } else {
          console.warn(
            `  → UYARI: "${farm.name}" çiftliği için districtCode="${farm.districtCode}" eşleşmedi`,
          );
        }
      }

      await farms.updateOne(
        { _id: farm._id },
        {
          $set: update,
          $unset: { cityCode: '', districtCode: '' },
        },
      );
      converted++;
    }

    console.log(
      `  → farms: ${converted}/${allFarms.length} kayıt cityId/districtId ObjectId'ye dönüştürüldü`,
    );
  },
};
