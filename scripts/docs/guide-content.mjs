// Kullanım kılavuzu içeriği (docs/kullanim-kilavuzu.html). Her madde: görsel (guide-shots.mjs çıktısı),
// başlık, ne işe yarar, neler yapılır, ipucu. Metinler panellerdeki gerçek menü ve düğme adlarını kullanır
// (web: apps/web/src/core/i18n/locales/tr/*.json, admin: apps/admin/src/lib/adminCopy.ts ve bileşenler).

export const INTRO = {
  title: 'AnimaIOT kullanım kılavuzu',
  lead: 'AnimaIOT; hayvanlara takılan sensörlü cihazlardan gelen veriyi toplar, hayvanla eşleştirir ve sağlık sorunlarını erken uyarıya dönüştürür. Bu kılavuz her paneli menü menü, ekran görüntüleriyle anlatır. Yeni başlıyorsanız önce "Hızlı başlangıç" bölümünü izleyin.',
  panels: [
    [
      'Çiftçi paneli (web)',
      'Bireysel ve kurumsal çiftçiler içindir. Çiftlik ve hayvan kaydı, cihaz ekleme, cihazı hayvana atama, canlı ölçümler ve sağlık grafiği burada.',
    ],
    [
      'Partner paneli (web)',
      'Kendi cihaz filosunu izleyen kurumsal iş ortakları içindir. Cihaz durumu, alarm eşikleri, destek talepleri ve entegrasyon bilgileri (API anahtarı, webhook) burada.',
    ],
    [
      'Yönetim paneli (admin)',
      'Platform ekibi içindir. Partnerler, cihaz envanteri, cihaz profilleri, firmware ve OTA güncellemeleri, sistem alarm eşikleri, destek ve denetim kayıtları burada yönetilir.',
    ],
  ],
  conventions: [
    'Listelerin üstünde arama kutusu ve "Kolonlar" menüsü bulunur; satırdaki "Detay", "Düzenle" ve "Sil" düğmeleri o kayıt üzerinde işlem yapar.',
    'Silme gibi geri alınamayan işlemler her zaman onay penceresiyle sorulur.',
    'Çiftçi panelinde sol üstteki çiftlik seçici aktif çiftliği belirler; Hayvanlar ve Cihazlar ekranları yalnızca o çiftliğin kayıtlarını gösterir.',
    'Cihaz durumu "Çevrimiçi" ya da "Çevrimdışı" olarak görünür; birkaç dakika veri göndermeyen cihaz otomatik olarak çevrimdışı işaretlenir.',
    'Web paneli ve mobil uygulama Türkçe, İngilizce, Almanca, Azerice, İspanyolca ve Rusça kullanılabilir; sunucudan gelen mesajlar da seçilen dilde gelir. Yönetim paneli Türkçedir.',
    'Bir menüyü ya da düğmeyi görmüyorsanız (yönetim panelinde) rolünüz o işleme yetkili değildir.',
  ],
};

/** Çiftçinin ilk gününden ilk alarma kadar: [başlık, açıklama] */
export const QUICKSTART = [
  [
    'Hesap açın',
    'Web paneli → "Kayıt ol". Üyelik tipini seçin: "Bireysel" (kendi çiftliğiniz) ya da "Kurumsal" (şirketiniz adına). Ad, soyad, e-posta, telefon, şifre, ülke ve dili girip "Kayıt Ol"a basın.',
  ],
  [
    'İlk çiftliğinizi oluşturun',
    'Kayıttan sonra kurulum ekranı açılır. Kurumsal hesapta önce "Şirket Bilgileri" adımında şirket adı, vergi numarası ve vergi dairesi istenir. Ardından çiftlik adı, ülke, il ve (isteğe bağlı) ilçe girip "Çiftliği Oluştur ve Başla"ya basın.',
  ],
  [
    'Hayvanlarınızı ekleyin',
    'Hayvanlar → "Yeni Hayvan". Küpe no zorunludur ve benzersiz olmalıdır; hayvan tipi, cinsiyet ve ırk seçin, doğum tarihi ve durumu girin.',
  ],
  [
    'Cihazı çiftliğinize ekleyin',
    'Cihazlar → "Cihaz Ekle". Cihazın üzerinde ya da kutusunda yazan "Cihaz Kodu" ile 6 haneli "Aktivasyon Kodu"nu girip "Cihazı Ekle"ye basın. Kodlar eşleşirse cihaz aktif çiftliğinize bağlanır.',
  ],
  [
    'Cihazı hayvana atayın',
    'Cihazlar listesinde atanmamış cihazın satırındaki "Ata" düğmesine basın, hayvanı seçin. Bir cihaz aynı anda tek hayvana atanır; atama geçmişi saklanır, böylece eski ölçümler doğru hayvanda kalır.',
  ],
  [
    'İzleyin',
    'Hayvanlar → "Detay": son ölçümler canlı güncellenir, "Sağlık Grafiği" 7 gün – 1 yıl arası geçmişi gösterir. Vücut sıcaklığı ya da nabız normal aralığın dışına çıkarsa ilgili kart kırmızıya döner ve açıklama gösterilir.',
  ],
];

/** [grup, [[görsel, başlık, ne işe yarar, [yapılabilenler], ipucu?]]] */
export const FARMER = [
  [
    'Giriş ve hesap',
    [
      [
        'web-login',
        'Giriş',
        'Çiftçi hesabıyla e-posta ve şifre kullanılarak giriş yapılır. Oturum tarayıcıda güvenli biçimde saklanır; sayfa yenilense de açık kalır.',
        ['E-posta ve şifre ile giriş', '"Kayıt ol" bağlantısıyla yeni hesap', '"Şifremi unuttum" ile şifre sıfırlama'],
        'Partner hesabınız varsa giriş ekranı farklıdır: web adresinin sonuna /partner/login yazın.',
      ],
      [
        'web-forgot-password',
        'Şifremi unuttum',
        'Giriş ekranındaki "Şifremi unuttum" bağlantısıyla açılır. Hesaba kayıtlı e-posta girilir; "Sıfırlama bağlantısı gönder" ile bu adrese şifre sıfırlama bağlantısı gönderilir. Bağlantı açıldığında "Yeni şifre" ve "Yeni şifre (tekrar)" alanlarıyla yeni şifre belirlenir, ardından giriş ekranına dönülür.',
        [
          'Bağlantı varsayılan olarak 60 dakika geçerlidir ve yalnızca bir kez kullanılabilir',
          'Yeni şifre kaydedilince tüm cihazlardaki oturumlar kapanır',
        ],
        'Güvenlik gereği ekran, adrese kayıtlı hesap olup olmadığını söylemez; e-posta gelmezse spam klasörünü kontrol edin. E-postaların gidebilmesi için yöneticinin SMTP ayarlarını yapmış olması gerekir.',
      ],
      [
        'web-register',
        'Kayıt ol',
        'Yeni çiftçi hesabı açılır. "Bireysel" kendi çiftliğini yöneten üretici, "Kurumsal" şirket adına çiftlik yöneten firmalar içindir.',
        ['Üyelik tipi seçimi', 'Ülke ve arayüz dili seçimi', 'Şifre en az 8 karakter olmalıdır'],
        null,
      ],
      [
        'web-settings',
        'Hesap Ayarları',
        'Sol alttaki kullanıcı menüsünden açılır. Ad, soyad ve telefon güncellenir; kurumsal hesapta firma ve konum bilgileri de buradadır.',
        ['"Ayarları Kaydet" ile profil güncelleme', '"Şifre Değiştir" kartı: şifre değişince diğer cihazlardaki oturumlar kapanır'],
        null,
      ],
    ],
  ],
  [
    'Çiftçi paneli menüsü',
    [
      [
        'web-dashboard',
        'Ana Sayfa',
        'Aktif çiftliğin özeti: çiftlik sayısı, aktif hayvan sayısı, çevrimiçi cihaz sayısı, cihaz-hayvan atamaları ve hayvanların sağlık durumu dağılımı (aktif, hasta, satıldı, öldü).',
        ['Sol üstteki çiftlik seçiciden aktif çiftliği değiştirme', 'Kartlardan ilgili listeye geçiş'],
        null,
      ],
      [
        'web-farms',
        'Çiftlikler',
        'Tüm çiftliklerinizin listesi ve konumları (il / ilçe).',
        ['"Yeni Çiftlik" ile çiftlik ekleme', 'Satırdan "Düzenle" ve "Sil"'],
        'Birden fazla çiftliğiniz varsa sol üstteki seçiciyle aralarında geçiş yaparsınız; Hayvanlar ve Cihazlar ekranları seçili çiftliğe göre süzülür.',
      ],
      [
        'web-dialog-farm',
        'Yeni Çiftlik',
        'Çiftlik adı, ülke ve il zorunludur; ilçe isteğe bağlıdır. İl ve ilçe listeleri ülkeye göre değişir (ör. Almanya\'da eyalet).',
        null,
        null,
      ],
      [
        'web-animals',
        'Hayvanlar',
        'Aktif çiftlikteki hayvanların listesi: küpe no, isim, tip, ırk, cinsiyet ve durum.',
        ['"Yeni Hayvan" ile kayıt', '"Detay" ile canlı ölçümler ve grafik', '"Düzenle" ile durum değişikliği (aktif, hasta, satıldı, öldü)', 'Arama ve sıralama'],
        null,
      ],
      [
        'web-dialog-animal',
        'Yeni Hayvan',
        'Küpe no zorunludur ve sistemde benzersiz olmalıdır; aynı numara girilirse form uyarır. Hayvan tipi seçildikten sonra ırk listesi o tipe göre dolar.',
        null,
        null,
      ],
      [
        'web-animal-detail',
        'Hayvan Detayı',
        'Hayvanın kimlik bilgileri, takılı cihazın pil ve son iletişim bilgisi, canlı ölçüm kartları (aktivite, vücut sıcaklığı, nabız, kan oksijeni, aşım/geviş aktivitesi) ve sağlık grafiği.',
        [
          'Ölçüm kartları cihazdan yeni veri geldikçe sayfayı yenilemeden güncellenir',
          '"Sağlık Grafiği": tek ölçüm ya da "Tümü"; 7 Gün, 30 Gün, 3 Ay, 1 Yıl ya da "Tarih Aralığı"',
          '"Resim Yükle" ile hayvan fotoğrafı',
        ],
        'Grafik, cihaz hayvana atandığı andan itibaren veri gösterir. Cihaz değiştirilse bile eski ölçümler hayvanın geçmişinde kalır.',
      ],
      [
        'web-animal-alert',
        'Sağlık uyarısı',
        'Vücut sıcaklığı 39,5 °C üstüne çıktığında, nabız 48–84 bpm dışına düştüğünde ya da kan oksijeni %90 altına indiğinde ilgili kart kırmızıya döner; kartın köşesindeki simge uyarının açıklamasını gösterir.',
        null,
        'Bu ekranda görülen örnekte hayvan ateşli: hem sıcaklık hem nabız yüksek. Kontrol için veteriner önerilir.',
      ],
      [
        'web-devices',
        'Cihazlar',
        'Aktif çiftliğe eklenmiş cihazlar: cihaz kodu, atandığı hayvan, firmware sürümü, durum ve son görülme zamanı.',
        ['"Cihaz Ekle" ile kodla cihaz sahiplenme', '"Ata" ile atanmamış cihazı hayvana bağlama', '"Kaldır" ile hayvan atamasını sonlandırma'],
        'Cihaz "Çevrimdışı" görünüyorsa pilini ve kapsama alanını kontrol edin; veri gelmeye başladığında otomatik olarak çevrimiçi olur.',
      ],
      [
        'web-dialog-device-claim',
        'Cihazı Çiftliğe Ekle',
        'Cihaz kodu cihazın üzerinde ya da kutusunda yazar; 6 haneli aktivasyon kodu kutuda ya da kurulum belgesindedir. İki kod birlikte doğrulanır, böylece başkasının cihazı yanlışlıkla eklenemez.',
        null,
        null,
      ],
    ],
  ],
];

export const PARTNER = [
  [
    'Partner paneli',
    [
      [
        'partner-login',
        'Partner Girişi',
        'Partner hesapları platform ekibi tarafından açılır; giriş bilgileri size iletilir. İlk girişte "Partner Bilgilerini Tamamlayın" ekranında vergi numarası, vergi dairesi, şehir ve ilçe istenir.',
        ['E-posta ve şifre ile giriş', '"Bireysel kullanıcı girişi" bağlantısıyla çiftçi girişine dönüş', '"Şifremi unuttum" ile şifre sıfırlama'],
        null,
      ],
      [
        'partner-forgot-password',
        'Şifremi Unuttum',
        'Partner giriş ekranındaki "Şifremi unuttum" bağlantısıyla açılır. Partner hesabının e-postası girilir; gelen bağlantı partner paneline ait "Yeni Şifre Belirle" ekranını açar.',
        ['Bağlantı tek kullanımlıktır ve süresi dolunca geçersiz olur', 'Yeni şifre kaydedilince tüm oturumlar kapanır'],
        null,
      ],
      [
        'partner-devices',
        'Cihazlar',
        'Partnerinize atanmış cihazlar: durum, haberleşme protokolü (HTTP, MQTT, LoRa…), yazılım sürümü ve son görülme zamanı.',
        ['Arama ve sıralama', '"Detay" ile cihaz detayı'],
        null,
      ],
      [
        'partner-device-detail',
        'Cihaz Detayı',
        'Cihazın pil, sinyal ve son güncelleme kartları, yapılandırma bilgileri (gönderim aralığı, güncelleme politikası ve kanalı, OTA, konfigürasyon profili) ve son 24 saatin telemetri grafiği.',
        ['Grafikte ölçüm seçimi (pil, sıcaklık, nabız…)', '"Destek Talebi Aç" ile bu cihaz için talep'],
        null,
      ],
      [
        'partner-alarm-rules',
        'Alarm Kuralları',
        'Cihazlarınızdan gelen ölçümler bu eşiklere göre değerlendirilir. Çiftlik ya da cihaz özel kuralı yoksa partnerinizin tüm cihazları için bu eşikler uygulanır; siz bir şey kaydetmezseniz sistem varsayılanları geçerlidir.',
        ['Min./maks. vücut sıcaklığı, min./maks. nabız, min. pil seviyesi', '"Kaydet" ile partnerinize özel eşik', '"Sistem Varsayılanına Dön" ile özel eşikleri kaldırma'],
        'Alarm, değer normale döndüğünde kendiliğinden kapanır; sınırda gidip gelen değerler için tekrar tekrar alarm üretilmez.',
      ],
      [
        'partner-tickets',
        'Destek Talepleri',
        'Platform ekibine açtığınız talepler; öncelik, durum (Açık, İşlemde, Çözüldü, Kapandı) ve tarih ile.',
        ['"Yeni Talep" ile talep açma', '"Detay" ile mesaj ve yönetici yanıtı'],
        null,
      ],
      [
        'partner-dialog-ticket',
        'Yeni Talep',
        '"Cihaz Sorunu" seçilirse ilgili cihaz seçilir ve konu otomatik doldurulur; "Diğer Konu" ile genel talep açılır. Öncelik Düşük, Normal ya da Yüksek olabilir.',
        null,
        null,
      ],
      [
        'partner-ticket-detail',
        'Talep detayı',
        'Talebin mesajı, önceliği, durumu ve platform ekibinin yanıtı. Yanıt geldiğinde durum "İşlemde" ya da "Çözüldü" olarak güncellenir.',
        null,
        null,
      ],
      [
        'partner-settings',
        'Hesabım',
        'Partner profili ve entegrasyon bilgileri dört sekmede: Partner Bilgileri, Vergi Bilgileri, Konum, Entegrasyon.',
        [
          'Partner adı, yetkili kişi, telefon güncelleme',
          '"Entegrasyon" sekmesi: API anahtarı, webhook secret ve telemetri endpoint\'i ("Kopyala" ile)',
          '"Şifre Değiştir"',
        ],
        'Entegrasyon bilgileri sistem tarafından üretilir ve salt okunurdur. Webhook ile gelen olayların imzasını webhook secret ile doğrularsınız.',
      ],
    ],
  ],
];

export const ADMIN = [
  [
    'Genel',
    [
      [
        'admin-login',
        'Yönetici Girişi',
        'Yalnızca yönetici hesapları giriş yapabilir. Roller yetkiye göre sıralanır: Süper Admin > Admin > Destek > Gözlemci. Gözlemci yalnızca görüntüler, Destek yalnızca destek taleplerini yönetir.',
        null,
        null,
      ],
      [
        'admin-forgot-password',
        'Şifremi Unuttum',
        'Yönetici giriş ekranındaki "Şifremi unuttum" bağlantısıyla açılır. Sıfırlama bağlantısı yönetici paneline yönlendirir; yeni şifre "Yeni Şifre Belirle" ekranında kaydedilir.',
        null,
        'Şifre sıfırlama e-postaları Sistem Ayarları → E-posta / SMTP ayarlarıyla gönderilir. Ayarları kaydettikten sonra "Test E-posta Gönder" ile kendi adresinize deneme e-postası gönderebilirsiniz.',
      ],
      [
        'admin-dashboard',
        'Genel Bakış',
        'Partnerler, Cihazlar ve Destek ekranlarına hızlı erişim kartları.',
        null,
        null,
      ],
    ],
  ],
  [
    'Operasyon',
    [
      [
        'admin-devices',
        'Cihazlar',
        'Platformdaki tüm cihazlar: durum, firmware, OTA politikası, profil, bağlı olduğu partner ve çiftlik.',
        [
          '"Yeni Cihaz" ile tek cihaz ya da toplu üretim',
          '"Cihaz Konfigürasyonu" ile seçili cihazlara toplu ayar',
          '"Detay", "Düzenle", "Sil"',
          'Birden fazla satır seçip toplu atama kaldırma',
        ],
        null,
      ],
      [
        'admin-dialog-device',
        'Yeni Cihaz',
        '"Tekil Ekle" sekmesinde cihaz kodu, donanım tipi, hedef endpoint ve isteğe bağlı partner girilir. "Çoklu / Otomatik Üret" sekmesi bir seferde çok sayıda cihaz üretir; her cihazın gizli anahtarı ve 6 haneli aktivasyon kodu otomatik oluşur.',
        null,
        'Cihaz kodu oluşturulduktan sonra değiştirilemez. Aktivasyon kodunu cihaz kutusuna basın; çiftçi cihazı bu kodla sahiplenir.',
      ],
      [
        'admin-device-detail',
        'Cihaz detayı',
        'Cihaz ve yazılım bilgisi (firmware, donanım tipi, güncelleme politikası ve kanalı, gönderim aralığı, profil), haberleşme ayarları ve sahiplik (partner, çiftlik, atandığı hayvan).',
        ['"Düzenle" ile ayar değişikliği'],
        null,
      ],
      [
        'admin-dialog-device-config',
        'Cihaz Konfigürasyonu',
        'Soldan partner, cihaz kodu ya da firmware ile süzüp cihazları seçin; sağda bir konfigürasyon profili seçin ya da alanları elle doldurun. Yalnızca doldurulan alanlar güncellenir.',
        ['"Bu Ayarları Profil Olarak Kaydet" ile yeni şablon', '"Uygula" ile seçili cihazlara gönderim'],
        'Cihaz yeni ayarı bir sonraki bağlantısında kendisi fark edip çeker; cihazın yeniden başlatılması gerekmez.',
      ],
      [
        'admin-gateways',
        "Gateway'ler",
        'LoRa gateway ve baz istasyonu envanteri: kod, ad, durum, sinyal, frekans ve bağlı cihaz sayısı.',
        ['"Yeni Gateway" ile kayıt', '"Detay" ile konum ve bağlı cihazlar'],
        null,
      ],
      ['admin-dialog-gateway', 'Yeni Gateway', 'Gateway kodu, ad, frekans (MHz), enlem/boylam ve adres girilir. Kod sonradan değiştirilemez.', null, null],
      ['admin-gateway-detail', 'Gateway detayı', 'Gateway\'in durumu, sinyali, frekansı, adresi ve bağlı cihazları.', null, null],
      [
        'admin-partners',
        'Partnerler',
        'Kurumsal iş ortakları: e-posta, durum (Aktif, Onay Bekliyor) ve cihaz sayısı.',
        ['"Yeni Partner" ile hesap açma', '"Detay" ile partner sayfası', 'Onay bekleyen partneri onaylama'],
        null,
      ],
      [
        'admin-dialog-partner',
        'Yeni Partner',
        'Partner adı, yetkili adı-soyadı, e-posta ve telefon girilir. Geçici şifre otomatik üretilir (yenilenebilir, kopyalanabilir); partner bu bilgilerle giriş yapıp profilini tamamlar.',
        null,
        null,
      ],
      [
        'admin-partner-detail',
        'Partner Detayı',
        'Partnerin iletişim ve vergi bilgileri, durumu ve partnere atanmış cihazlar.',
        ['"Cihaz Ata" ile partnere cihaz bağlama', 'Satırdan "Kaldır" ile cihazı partnerden ayırma'],
        null,
      ],
      [
        'admin-tickets',
        'Destek Talepleri',
        'Partnerlerden gelen tüm talepler: konu, partner, cihaz, öncelik, durum ve tarih.',
        ['"Detay" ile talebi açma'],
        null,
      ],
      [
        'admin-ticket-detail',
        'Talep Detayı',
        'Partnerin mesajı ve talep bilgileri. Sağdaki "Admin yanıtı" alanına yazıp "Gönder" ile yanıtlanır; durum ve öncelik soldan değiştirilir.',
        null,
        'Destek rolündeki kullanıcılar yalnızca bu ekranda işlem yapabilir.',
      ],
    ],
  ],
  [
    'IoT Kontrol Planı',
    [
      [
        'admin-config-profiles',
        'Cihaz Profilleri',
        'Cihazlara atanabilen ortak ayar şablonları: protokol, hedef tipi, hedef endpoint, gönderim aralığı ve yeniden deneme sayısı.',
        ['"Yeni Profil" ile şablon', '"Düzenle", "Sil"'],
        null,
      ],
      [
        'admin-dialog-config-profile',
        'Yeni Profil Oluştur',
        'Profil adı ve açıklaması, protokol (HTTP, MQTT, LoRa…), hedef tipi ve endpoint, aralık / retry / timeout değerleri ile OTA güncelleme politikası ve kanalı.',
        null,
        null,
      ],
      [
        'admin-firmware',
        'Firmware',
        'Yüklenmiş firmware sürümleri: kanal (Stable…), donanım tipi, dosya, boyut ve yüklenme tarihi.',
        ['"Yeni Firmware" ile dosya yükleme', '"Detay" ile dağıtımlar ve güncelleme geçmişi', '"Sil"'],
        null,
      ],
      [
        'admin-dialog-firmware',
        'Yeni Firmware Yükle',
        'Sürüm numarası, donanım tipi, sürüm notları ve dosya seçilir. "Beklenen SHA-256" girilirse sunucu yüklenen dosyanın özetini bununla karşılaştırır; uyuşmazsa yükleme reddedilir. Büyük dosyalarda ilerleme yüzdesi gösterilir.',
        null,
        null,
      ],
      ['admin-firmware-detail', 'Firmware detayı', 'Sürüm bilgileri, dosya özeti (checksum), bu sürümle yapılan dağıtımlar ve cihaz bazında güncelleme geçmişi.', null, null],
      [
        'admin-ota',
        'OTA Güncellemeleri',
        'Uzaktan (kablosuz) firmware dağıtımları: toplam firmware, aktif dağıtım, başarılı ve hatalı sayıları ile dağıtım listesi.',
        ['"Yeni OTA Başlat" ile dağıtım sihirbazı', '"Firmware Yükle" kısayolu', '"Detay" ile dağıtım ilerlemesi'],
        null,
      ],
      [
        'admin-dialog-ota',
        'Yeni OTA Güncellemesi Başlat',
        'Dört adımlı sihirbaz: Firmware (dağıtılacak sürüm) → Hedef (tüm cihazlar, partner ya da seçili cihazlar) → Zamanlama (hemen ya da ileri tarih, kademeli yüzde, isteğe bağlı otomatik durdurma eşiği ve geri dönülecek sürüm) → Onay.',
        null,
        'Kademeli dağıtımda önce cihazların bir kısmı güncellenir. Hata oranı belirlediğiniz eşiği aşarsa dağıtım kendiliğinden durur ve yeni sürümü almış cihazlar otomatik olarak geri dönülecek sürüme (seçilmediyse önceki sürümlerine) döndürülür.',
      ],
      [
        'admin-ota-detail',
        'OTA Dağıtım Detayı',
        'Firmware, hedef, zamanlama ve uygun cihaz sayısı kartları; başarılı / hatalı / devam eden / bekleyen dağılımıyla ilerleme çubuğu ve cihaz bazında güncelleme kayıtları.',
        ['Bekleyen ya da devam eden dağıtımı iptal etme (isteğe bağlı geri alma ile)'],
        null,
      ],
      [
        'admin-alarm-rules',
        'Alarm Kuralları',
        'Sistem geneli varsayılan eşikler: min./maks. vücut sıcaklığı, min./maks. nabız, min. pil seviyesi ve kapak açık alarmı. Cihaz, çiftlik ya da partner özel kuralı yoksa bunlar uygulanır.',
        ['"Kaydet"'],
        'Öncelik sırası: cihaz kuralı → çiftlik kuralı → partner kuralı → sistem varsayılanı. Partnerler kendi varsayılanlarını partner panelinden yönetir.',
      ],
    ],
  ],
  [
    'Yönetim',
    [
      [
        'admin-users',
        'Ekip & Yetkiler',
        'Yönetici hesapları: rol, durum ve son giriş.',
        ['"Yeni Kullanıcı" ile yönetici ekleme', '"Düzenle" ile rol değişikliği', '"Sil"'],
        'Bu ekranı yalnızca Süper Admin kullanabilir.',
      ],
      ['admin-dialog-user', 'Yeni Kullanıcı', 'Ad, soyad, e-posta, telefon, rol (Süper Admin, Admin, Destek, Gözlemci) ve şifre girilir.', null, null],
      [
        'admin-settings',
        'Sistem Ayarları',
        '"Genel" sekmesinde partner başına en fazla cihaz sayısı ve oturum zaman aşımı; "E-posta / SMTP" sekmesinde sistemin e-posta göndereceği sunucu ayarları.',
        null,
        null,
      ],
      [
        'admin-integrations',
        'Entegrasyonlar',
        'Webhook abonelikleri: olaylar gerçekleştiğinde (cihaz çevrimiçi/çevrimdışı, alarm, telemetri, firmware, atama) belirlenen adrese imzalı bildirim gönderilir.',
        ['"Yeni Webhook"', '"Detay" ile teslimat kayıtları', '"Düzenle", "Sil"'],
        null,
      ],
      [
        'admin-dialog-webhook',
        'Yeni Webhook',
        'Webhook adı, hedef URL ve dinlenecek olaylar seçilir. Her bildirim gizli anahtarla imzalanır; alıcı imzayı doğrulayarak bildirimin AnimaIOT\'tan geldiğinden emin olur.',
        null,
        'Teslim edilemeyen bildirimler belirli aralıklarla yeniden denenir.',
      ],
      [
        'admin-integration-detail',
        'Webhook detayı',
        'URL, gizli anahtar (maskeli), durum, kapsam ve olaylar; sağda teslimat kayıtları.',
        ['"Test Gönder" ile deneme bildirimi'],
        null,
      ],
      [
        'admin-audit-logs',
        'Aktivite Logları',
        'Yönetim işlemlerinin kaydı: tarih, kullanıcı, işlem, hedef ve IP adresi. Kim, ne zaman, neyi değiştirdi sorusunun cevabı buradadır.',
        ['Arama ve sıralama'],
        null,
      ],
      ['admin-account', 'Hesabım', 'Oturum sahibinin profil bilgileri ve şifre değişikliği.', null, null],
    ],
  ],
];

/** Sık yapılan işler: [başlık, [adımlar]] */
export const FLOWS = [
  [
    'Yeni bir partneri devreye almak',
    [
      'Yönetim paneli → Partnerler → "Yeni Partner": bilgileri girin, geçici şifreyi kopyalayın ve "Kaydet".',
      'Giriş bilgilerini partnere iletin. Partner web panelinde /partner/login adresinden girer ve vergi / konum bilgilerini tamamlar.',
      'Partnerler → partnerin "Detay" sayfası → "Cihaz Ata" ile cihazlarını bağlayın.',
      'Gerekirse partner Alarm Kuralları ekranından kendi eşiklerini, Hesabım → Entegrasyon sekmesinden API anahtarı ve webhook bilgilerini alır.',
    ],
  ],
  [
    'Yeni cihaz partisi üretip sahaya göndermek',
    [
      'Yönetim paneli → Cihazlar → "Yeni Cihaz" → "Çoklu / Otomatik Üret": adet, kod öneki ve donanım tipini girin.',
      'Üretilen cihaz kodlarını ve 6 haneli aktivasyon kodlarını etiket/kutu baskısı için alın.',
      'Gerekirse "Cihaz Konfigürasyonu" ile bir profil (ör. "Standart HTTP — 15 dk") uygulayın.',
      'Çiftçi cihazı web panelinde Cihazlar → "Cihaz Ekle" ile kodlarla sahiplenir.',
    ],
  ],
  [
    'Firmware güncellemesi dağıtmak',
    [
      'Firmware → "Yeni Firmware": sürüm, donanım tipi, sürüm notları ve dosyayı girin; varsa beklenen SHA-256 değerini ekleyin.',
      'OTA Güncellemeleri → "Yeni OTA Başlat": sürümü seçin, hedefi belirleyin.',
      'Zamanlama adımında riskli sürümlerde kademeli yüzde (ör. %10), otomatik durdurma eşiği ve isteğe bağlı geri dönülecek sürümü girin; eşik aşılırsa dağıtım durur ve güncellenen cihazlar otomatik geri döndürülür.',
      'Onaylayın ve "Detay" ekranından ilerlemeyi izleyin; sorun görürseniz dağıtımı iptal edin (isterseniz "Yeni sürümü almış cihazları geri döndür" seçeneğiyle).',
    ],
  ],
  [
    'Bir hayvanın cihazını değiştirmek',
    [
      'Çiftçi paneli → Cihazlar → eski cihazın satırında "Kaldır" ile atamayı sonlandırın.',
      'Yeni cihazı "Cihaz Ekle" ile çiftliğe ekleyin (yoksa).',
      'Yeni cihazın satırındaki "Ata" ile aynı hayvanı seçin.',
      'Hayvan detayındaki grafik eski ve yeni cihazın ölçümlerini kesintisiz gösterir.',
    ],
  ],
  [
    'Sık alarm gelen bir sürüde eşikleri ayarlamak',
    [
      'Önce hayvan detayında grafiğe bakın: değerler gerçekten mi sınırın dışında, yoksa sürü için normal aralık mı farklı?',
      'Partner cihazlarıysa partner panelinde Alarm Kuralları ekranından eşikleri güncelleyin.',
      'Tüm platform için değişiklik gerekiyorsa yönetim panelinde Alarm Kuralları ekranından sistem varsayılanını değiştirin.',
    ],
  ],
  [
    'Partner destek talebini yanıtlamak',
    [
      'Yönetim paneli → Destek → talebin "Detay"ı.',
      'Durumu "İşlemde" yapın, "Admin yanıtı" alanına yanıtı yazıp "Gönder".',
      'Sorun çözülünce durumu "Çözüldü" olarak güncelleyin; partner yanıtı kendi panelinde görür.',
    ],
  ],
];
