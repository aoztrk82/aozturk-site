// Malzeme kataloğu. Marka yok, ürün tipi var: rafta bu isimle aranabilir.
// cat: 'kimyasal' | 'ekipman' | 'bez'

export const CATEGORIES = [
  { id: 'kimyasal', title: 'Kimyasallar' },
  { id: 'bez', title: 'Mikrofiber ve aplikatörler' },
  { id: 'ekipman', title: 'Ekipman ve fırçalar' },
];

export const PRODUCTS = {
  // ── Yıkama ──
  sampuan: { name: 'pH nötr oto şampuanı', cat: 'kimyasal', note: 'Wax, seramik ve PPF\'e zarar vermez. Bulaşık deterjanı kullanma.' },
  snowfoam: { name: 'Ön yıkama köpüğü (snow foam)', cat: 'kimyasal', note: 'Kiri yumuşatır, eldivenle temas öncesi çiziği azaltır.' },
  rinseless: { name: 'Durulamasız / susuz yıkama solüsyonu', cat: 'kimyasal', note: 'Kiri kapsülleyip kaydırır. Bol bezle kullanılır.' },
  bocek: { name: 'Böcek ve kuş pisliği temizleyici', cat: 'kimyasal', note: 'Kuruyan kalıntıyı yumuşatır, kazımadan alınır.' },
  apc: { name: 'Çok amaçlı temizleyici (APC)', cat: 'kimyasal', note: 'Seyreltilerek kullanılır: hafif işler 1:10, ağır işler 1:4. Deriye ve ekranlara kullanma.' },

  // ── Dekontaminasyon ──
  demir: { name: 'Demir tozu sökücü (iron remover)', cat: 'kimyasal', note: 'Metal parçacıklarla tepkimeye girip mora döner. Kurumasına izin verme.' },
  katran: { name: 'Katran / zift sökücü', cat: 'kimyasal', note: 'Solvent bazlıdır; sonrasında bölgeyi şampuanla tekrar yıka.' },
  kil: { name: 'Kil (clay bar) veya kil eldiveni', cat: 'ekipman', note: 'Boyaya gömülü kiri söker. Yere düşen kili at.' },
  kilKaydirici: { name: 'Kil kaydırıcı (clay lube)', cat: 'kimyasal', note: 'Yoksa bol şampuanlı su da olur. Kil kuru boyada asla kullanılmaz.' },
  kirec: { name: 'Su lekesi / kireç sökücü', cat: 'kimyasal', note: 'Hafif asidiktir: serin panelde, kısa süre, sonra durula.' },

  // ── Pasta-cila ──
  makine: { name: 'Orbital (DA) polisaj makinesi', cat: 'ekipman', note: 'Yeni başlayan için rotatif değil, orbital önerilir.' },
  pedler: { name: 'Pasta pedi (sert) + cila pedi (yumuşak)', cat: 'bez', note: 'Her ürün için ayrı ped kullan.' },
  pasta: { name: 'Pasta (cutting compound)', cat: 'kimyasal', note: 'Çizik ve hareyi alır, boyada matlık bırakabilir.' },
  cila: { name: 'Cila (finishing polish)', cat: 'kimyasal', note: 'Pastanın bıraktığı matlığı alır, derin parlaklık verir.' },
  ipa: { name: 'Panel temizleyici (IPA, %15-25 seyreltik)', cat: 'kimyasal', note: 'Cila yağını alır, korumanın tutunmasını sağlar.' },
  bant: { name: 'Maskeleme bandı', cat: 'ekipman', note: 'Plastik, kauçuk conta ve PPF kenarlarını korur.' },
  lamba: { name: 'Kontrol lambası / güçlü el feneri', cat: 'ekipman', note: 'Çizik ve hareyi ancak açılı ışıkta görürsün.' },

  // ── Koruma ──
  spreyKoruma: { name: 'Sprey sealant / hızlı koruma', cat: 'kimyasal', note: 'Islak ya da kuru boyaya sıkılıp silinir.' },
  wax: { name: 'Wax veya sealant (uzun ömürlü)', cat: 'kimyasal', note: 'İnce sürülür, ürünün söylediği kadar bekletilip silinir.' },
  sio2: { name: 'SiO2 seramik bakım spreyi', cat: 'kimyasal', note: 'Seramik kaplamanın su itici etkisini tazeler.' },
  ppfKoruma: { name: 'PPF uyumlu sealant / bakım spreyi', cat: 'kimyasal', note: 'Filmi sarartmaz. Karnauba wax PPF\'te önerilmez.' },

  // ── Cam & dış detay ──
  cam: { name: 'Amonyaksız cam temizleyici', cat: 'kimyasal', note: 'Amonyak cam filmine ve iç plastiklere zarar verir.' },
  yagFilm: { name: 'Cam yağ filmi sökücü (cam polish)', cat: 'kimyasal', note: 'Silecek izini ve yağ tabakasını alır.' },
  yagmur: { name: 'Yağmur kaydırıcı', cat: 'kimyasal', note: 'Temiz, yağsız ve kuru cama uygulanır.' },
  trim: { name: 'Dış plastik yenileyici (trim restorer)', cat: 'kimyasal', note: 'Solmuş plastiği koyulaştırır ve korur.' },
  farKit: { name: 'Far parlatma seti', cat: 'kimyasal', note: 'Zımpara + cila + UV koruma içeren set. UV korumasız far tekrar sararır.' },

  // ── Jant & lastik ──
  jant: { name: 'pH nötr (asitsiz) jant temizleyici', cat: 'kimyasal', note: 'Tüm jant tiplerinde güvenli. Asitli jant temizleyiciden kaçın.' },
  lastikTemiz: { name: 'Lastik temizleyici (veya güçlü APC)', cat: 'kimyasal', note: 'Köpük beyaz çıkana kadar fırçala.' },
  lastikSaten: { name: 'Su bazlı lastik parlatıcı', cat: 'kimyasal', note: 'Doğal saten görünüm, boyaya sıçramaz.' },
  lastikParlak: { name: 'Solvent bazlı lastik parlatıcı', cat: 'kimyasal', note: 'Islak görünüm. İnce sür, fazlasını sil yoksa boyaya sıçrar.' },
  jantFirca: { name: 'Jant fırçaları (jant içi + bijon fırçası)', cat: 'ekipman', note: 'Boyada kullandığın eldiven/bezle asla jant yıkama.' },
  lastikFirca: { name: 'Sert kıllı lastik fırçası', cat: 'ekipman' },
  camurlukFirca: { name: 'Uzun saplı çamurluk fırçası', cat: 'ekipman' },
  jantKova: { name: 'Jantlar için ayrı kova', cat: 'ekipman', note: 'Balata tozu boyayı çizer, kovaları karıştırma.' },

  // ── Motor ──
  motorKoruma: { name: 'Su bazlı motor plastik koruyucu', cat: 'kimyasal', note: 'Yağlı, toz çeken ürünlerden kaçın.' },
  poset: { name: 'Naylon poşet / folyo', cat: 'ekipman', note: 'Hava girişi, sigorta kutusu ve alternatör gibi elektrik aksamını örtmek için.' },

  // ── İç mekan ──
  icTemiz: { name: 'İç yüzey temizleyici (interior detailer)', cat: 'kimyasal', note: 'Plastik, vinil ve kauçuk için yumuşak formül.' },
  icKoruma: { name: 'İç plastik koruyucu (UV, mat)', cat: 'kimyasal', note: 'Parlak/yağlı olmayanı seç: cama yansımaz, kaygan olmaz.' },
  deriTemiz: { name: 'Deri temizleyici (pH dengeli)', cat: 'kimyasal', note: 'APC deriyi kurutur. Deriye özel ürün kullan.' },
  deriBakim: { name: 'Deri bakım kremi / koruyucu', cat: 'kimyasal', note: 'Az miktarda, ince kat. Fazlası yapışkanlık yapar.' },
  doseme: { name: 'Döşeme ve halı temizleyici', cat: 'kimyasal', note: 'Kumaş koltuk, taban halısı ve halı paspas için.' },
  leke: { name: 'Enzimli leke çıkarıcı', cat: 'kimyasal', note: 'Kahve, yiyecek, ter gibi organik lekeleri parçalar.' },
  alcantara: { name: 'Alcantara / süet temizleyici', cat: 'kimyasal', note: 'Islatmadan, az ürünle çalışılır.' },
  koku: { name: 'Enzimli koku giderici', cat: 'kimyasal', note: 'Kokuyu bastırmaz, kaynağını parçalar.' },
  kabinFiltre: { name: 'Polen (kabin) filtresi', cat: 'ekipman', note: 'Kalıcı kokunun sık nedeni. Aracına uygun olanı al.' },

  supurge: { name: 'Elektrikli süpürge (dar uç + fırça başlık)', cat: 'ekipman' },
  detayFirca: { name: 'Yumuşak detay fırçası seti', cat: 'ekipman', note: 'Havalandırma, dikiş yerleri, düğmeler için.' },
  deriFirca: { name: 'Yumuşak kıllı deri fırçası', cat: 'ekipman', note: 'Domuz kılı ya da yumuşak sentetik.' },
  haliFirca: { name: 'Orta sert halı / döşeme fırçası', cat: 'ekipman' },
  susetFirca: { name: 'Süet / alcantara fırçası', cat: 'ekipman' },
  tuyFirca: { name: 'Kauçuk tüy toplama fırçası (pet hair)', cat: 'ekipman', note: 'Tek yönde sürtünce tüyleri toplar.' },
  ekstraktor: { name: 'Halı yıkama makinesi (ekstraktör), opsiyonel', cat: 'ekipman', note: 'Yoksa nemli mikrofiber + sıkma yöntemiyle de yapılır.' },
  hava: { name: 'Hava tabancası / kompresör, opsiyonel', cat: 'ekipman', note: 'Dar boşluklardaki kum ve tozu üfler.' },

  // ── Genel ──
  kova2: { name: '2 kova + kir ayırıcı ızgara (grit guard)', cat: 'ekipman', note: 'Biri şampuanlı, biri durulama. Eldivendeki kir boyaya geri dönmez.' },
  basincli: { name: 'Basınçlı yıkama makinesi', cat: 'ekipman', note: 'Boyaya en az 30 cm mesafeden, geniş açılı uçla.' },
  kopukTabanca: { name: 'Köpük tabancası (foam lance)', cat: 'ekipman' },
  pompaSprey: { name: 'Pompalı köpük spreyi, opsiyonel', cat: 'ekipman', note: 'Basınçlı makine olmadan ön yıkama köpüğü için.' },
  eldivenYikama: { name: 'Mikrofiber yıkama eldiveni (2 adet)', cat: 'bez', note: 'Biri üst paneller, biri kirli alt bölgeler için.' },
  kurulama: { name: 'Büyük kurulama havlusu (twisted loop)', cat: 'bez', note: 'Sürtme, bastırarak veya tek yönde çekerek kurula.' },
  mf: { name: 'Genel amaçlı mikrofiber bezler (8-10 adet)', cat: 'bez', note: 'İç, dış, jant için renklerine göre ayır.' },
  mfYumusak: { name: 'Uzun tüylü yumuşak mikrofiber (2-3 adet)', cat: 'bez', note: 'Cila/koruma silmek ve hassas yüzeyler için.' },
  mfCam: { name: 'Cam mikrofiberi (waffle / düz dokulu)', cat: 'bez' },
  aplikator: { name: 'Köpük / mikrofiber aplikatör pedi', cat: 'bez' },
  koruyucuEldiven: { name: 'Nitril eldiven ve göz koruması', cat: 'ekipman', note: 'Demir tozu, jant ve katran ürünleri için.' },
  pusket: { name: 'Sprey şişesi (seyreltme için, 2-3 adet)', cat: 'ekipman', note: 'APC ve diğer seyreltilen ürünler için, üstüne oranı yaz.' },
};
