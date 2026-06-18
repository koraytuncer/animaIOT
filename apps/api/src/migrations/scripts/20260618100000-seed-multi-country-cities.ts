import { ObjectId } from 'mongodb';
import type { Migration } from '../runner';
import { getCitySeedByCountry } from '../data/cities.seed';

const NON_TR_COUNTRIES = ['AZ', 'ES', 'RU', 'DE'];

export const seedMultiCountryCities: Migration = {
  name: '20260618100000-seed-multi-country-cities',
  async up(db) {
    const cities = db.collection('cities');

    // 1) Backfill: mevcut TR kayıtlarına countryCode ekle (ObjectId'ler korunur)
    const backfill = await cities.updateMany(
      { countryCode: { $exists: false } },
      { $set: { countryCode: 'TR' } },
    );
    console.log(`  → TR backfill: ${backfill.modifiedCount} kayıt güncellendi`);

    // 2) Eski code_1 unique index'i kaldır, bileşik index oluştur.
    //    Yeni ülkeler eklenmeden ÖNCE yapılmalı; aksi halde farklı ülkelerin
    //    aynı kodlu (ör. "01") şehirleri global code unique index'ine takılır.
    try {
      await cities.dropIndex('code_1');
      console.log('  → Eski code_1 unique index kaldırıldı');
    } catch {
      console.log('  → code_1 index bulunamadı, atlanıyor');
    }

    await cities.createIndex(
      { countryCode: 1, code: 1 },
      { unique: true },
    );
    console.log('  → Yeni { countryCode, code } bileşik unique index oluşturuldu');

    // 3) Yeni ülkelerin şehirlerini ekle (varsa atla)
    const now = new Date();
    for (const country of NON_TR_COUNTRIES) {
      const existing = await cities.countDocuments({ countryCode: country });
      if (existing > 0) {
        console.log(`  → ${country}: zaten ${existing} kayıt var, atlanıyor`);
        continue;
      }

      const seed = getCitySeedByCountry(country);
      if (seed.length === 0) continue;

      const docs = seed.map((row) => ({
        countryCode: row.countryCode,
        code: row.code,
        label: row.label,
        districts: row.districts.map((d) => ({
          _id: new ObjectId(),
          code: d.code,
          label: d.label,
        })),
        active: true,
        createdAt: now,
        updatedAt: now,
      }));

      await cities.insertMany(docs);
      const districtCount = seed.reduce((sum, c) => sum + c.districts.length, 0);
      console.log(
        `  → ${country}: ${seed.length} şehir, ${districtCount} ilçe eklendi`,
      );
    }

    // 4) Farm'lara countryCode backfill (mevcut tüm farm'lar TR)
    const farms = db.collection('farms');
    const farmBackfill = await farms.updateMany(
      { countryCode: { $exists: false } },
      { $set: { countryCode: 'TR' } },
    );
    console.log(
      `  → farms: ${farmBackfill.modifiedCount} kayıta countryCode:'TR' eklendi`,
    );

    // 5) User'lara country + language backfill
    const users = db.collection('users');
    const userBackfill = await users.updateMany(
      { country: { $exists: false } },
      { $set: { country: 'TR', language: 'tr' } },
    );
    console.log(
      `  → users: ${userBackfill.modifiedCount} kayıta country:'TR', language:'tr' eklendi`,
    );

    const totalCities = await cities.countDocuments();
    console.log(`  → Toplam şehir sayısı: ${totalCities}`);
  },
};
