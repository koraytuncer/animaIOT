Multi-Country (Çoklu Ülke) Desteği Planı
Context
Uygulama şu an yalnızca Türkiye'ye özel çalışıyor (il/ilçe sistemi). 5 dil desteği ekledik ama lokasyon tek ülke. Farklı ülkelerdeki çiftçileri desteklemek + hangi ülkelerden kullanıcı var analiz edebilmek için çoklu ülke mimarisi gerekiyor.

Temel Mimari Kararlar
1. Ülke → Hem kullanıcıya hem çiftliğe
User: country (analytics — hangi ülkeden kullanıcılarımız var) + language (dil tercihi)
Farm: countryCode (çiftliğin bulunduğu ülke — kullanıcıdan farklı olabilir)
Kayıt formunda ülke + dil sorulur, çiftlik oluştururken de ayrıca çiftliğin ülkesi sorulur
2. Şehir kodları: ISO 3166-2 standardı
Büyük SaaS platformları (Shopify, Stripe) ISO 3166-2 kullanır. Format: TR-01 (Adana), AZ-BA (Bakü), ES-AN (Endülüs). Avantajları:

Uluslararası standart, insanlar tarafından okunabilir
Farklı ülkelerde aynı "01" kodu çakışmaz
Dış entegrasyonlara hazır (lojistik, raporlama)
MongoDB'de tek alan üzerinde unique index yeterli
City schema'da code alanı ISO 3166-2 formatına geçer. Mevcut TR kodları 01 → TR-01 olarak migrate edilir.

3. Ayrı Country koleksiyonu OLUŞTURULMAZ
5 ülke statik TypeScript sabiti olarak yönetilir. Her ülkenin region/subregion terminolojisi (İl/İlçe, Oblast/Rayon, County/District) sabitte tanımlı.

4. Her ülke: Şehir + İlçe seviyesi (tıpkı Türkiye gibi)
Ankara/Mamak örneği tüm ülkelere uygulanır. Köy/mahalle seviyesine inilmez.

TR: İl → İlçe (81 il)
AZ: Şehir → Rayon (~66 rayon)
ES: Comunidad Autónoma → Provincia (17 topluluk, 50 eyalet)
RU: Oblast/Kray → Rayon (85 federal birim, major şehirler)
GB: County → District (ceremonial counties + districts)
5. Veri kaynağı: GeoNames dump
geonames.org/export/dump/ adresinden ülke bazlı dosyalar indirilir (ücretsiz, CC BY 4.0). admin1CodesASCII.txt (şehir/eyalet) ve admin2Codes.txt (ilçe/bölge) dosyaları ülke koduna göre filtrelenir ve JSON'a çevrilir.

6. Telefon: 5 ülke kodu dropdown + input
Kütüphane kullanmaya gerek yok (sadece 5 seçenek). Custom PhoneInput bileşeni: bayrak + alan kodu (solda dropdown) + numara (sağda input). Veritabanında sadece alan kodu hariç numara saklanır, alan kodu ülke bilgisinden türetilir. Veya E.164 tam format saklanır — ikisi de kabul edilebilir.

Uygulama Adımları
Faz 1: Backend Şema + Veri
1.1 Ülke sabitleri

Yeni dosya: apps/api/src/common/countries.ts
COUNTRIES dizisi: { code, phoneCode, isoPrefix, regionType, subregionType }
Frontend'te de aynı yapı: apps/web/src/core/constants/countries.ts
1.2 City schema güncelle

apps/api/src/modules/cities/city.schema.ts
code alanı artık ISO 3166-2 formatında: TR-01, AZ-BA, ES-AN
countryCode alanı eklenir (index'li, filtreleme için)
Unique index: { code: 1 } yeterli (ISO kodu zaten ülkeyi içeriyor)
1.3 Farm schema güncelle

countryCode: string (zorunlu)
1.4 User schema güncelle

country: string (kullanıcının ülkesi — analytics)
language: string (dil tercihi, default: 'tr')
1.5 Seed dosyaları

Mevcut cities.json kalır (TR verisi)
Yeni: cities-AZ.json, cities-ES.json, cities-RU.json, cities-GB.json
GeoNames'ten indirilip mevcut [{value, text, districts}] formatına çevrilir
cities.seed.ts güncellenir: tüm dosyaları yükleyip countryCode etiketler, code'ları ISO formatına çevirir
1.6 Migration

Mevcut city code'ları 01 → TR-01 formatına çevir
Mevcut farm'lara countryCode: 'TR' ekle
Mevcut user'lara country: 'TR', language: 'tr' ekle
Yeni ülke city verilerini seed et
Eski { code: 1 } unique index'i ISO formatı ile güncelle
Faz 2: Backend API
2.1 CitiesService

getTaxonomy(countryCode) — ülkeye göre filtrele
getCountries() — COUNTRIES sabitini döndür
2.2 CitiesController

GET /cities?country=TR — ülke filtreli taxonomy
GET /cities/countries — desteklenen ülkeler
2.3 FarmDTO

countryCode ekle (@IsIn(COUNTRY_CODES))
2.4 RegisterDto

country ekle (opsiyonel, @IsIn(COUNTRY_CODES))
language ekle (opsiyonel, @IsIn dil kodları)
2.5 AuthService

Kayıtta country + language kaydet
Login response'unda language döndür → frontend dil senkronize etsin
Faz 3: Frontend
3.1 FarmLocationFields güncelle

Üstte ülke dropdown (bayraklı) → altında şehir | ilçe (mevcut gibi)
Ülke değişince useCities(countryCode) ile o ülkenin verisi çekilir
Şehir/İlçe label'ları ülkeye göre dinamik (İl/İlçe, Oblast/Rayon, County/District)
Ülke değişince şehir + ilçe sıfırlanır
3.2 RegisterForm güncelle

Ülke seçici: bayraklı SearchableSelect (5 ülke)
Dil seçici: bayraklı SearchableSelect (mevcut LANGUAGES)
Telefon: PhoneInput bileşeni (bayrak + alan kodu dropdown + input)
3.3 PhoneInput bileşeni

apps/web/src/components/common/PhoneInput.tsx
Solda: bayrak + alan kodu dropdown (5 ülke)
Sağda: numara input
Çıktı: tam numara (alan kodu + numara)
3.4 Farm tipi + schema

farmTypes.ts: countryCode ekle
farmSchema.ts: countryCode zorunlu alan
3.5 Login sonrası dil senkronizasyonu

Login response → i18n.changeLanguage(user.language)
3.6 SearchableSelect locale fix

normalizeSearch → aktif i18n diline göre locale kullan
Faz 4: i18n
Frontend + Backend 5 dil dosyasına eklenir:

Ülke adları: countries.TR, countries.AZ...
Bölge terimleri: regionLabel.TR: "İl", regionLabel.GB: "County"...
Form label'ları: country, countryPlaceholder, phoneCode...
Validation: countryRequired
Backend hata mesajları: invalidCountry
Ölçeklenebilirlik — Yeni Ülke Ekleme
Almanya (DE) eklemek için:

cities-DE.json seed dosyası oluştur (GeoNames'ten)
COUNTRIES sabitine ekle (backend + frontend)
public/flags/de.svg bayrak ekle
i18n dosyalarına "DE": "Almanya" çevirisi ekle
Migration yaz: DE şehirlerini seed et
Bileşen/servis kodu değişmez
Doğrulama
Migration çalıştır → mevcut TR verisi bozulmadı
Kayıt: ülke + dil + telefon alan kodu test
Yeni çiftlik: ülke → şehir → ilçe cascade çalışıyor
Mevcut TR çiftlikleri sorunsuz
5 dilde tüm yeni ekranlar
npx tsc --noEmit iki tarafta geçmeli
Hardcoded string taraması