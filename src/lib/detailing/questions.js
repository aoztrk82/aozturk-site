// Soru tanımları. Her bölüm sihirbazda ayrı bir ekran olur.
// type: 'single' → tek seçim (zorunlu), 'multi' → çoklu seçim (boş bırakılabilir, required:true değilse)
// showIf(a): cevaplara göre sorunun görünüp görünmeyeceği

const has = (a, id, v) => Array.isArray(a[id]) && a[id].includes(v);

export const SECTIONS = [
  {
    id: 'start',
    title: 'Nereleri temizleyeceğiz?',
    lead: 'Bugün aracın hangi kısımlarıyla uğraşacağını seç. Sonraki sorular buna göre gelir.',
    always: true,
  },
  { id: 'ic', title: 'İç mekan', lead: 'Malzemeye göre doğru temizleyici değişir. Emin değilsen en yakın seçeneği işaretle.', area: 'ic' },
  { id: 'dis', title: 'Dış / Boya', lead: 'Boyadaki koruma katmanı hangi kimyasalı kullanabileceğini belirler.', area: 'dis' },
  { id: 'jant', title: 'Jant & Lastik', lead: 'Jant yüzeyi ne kadar hassassa temizleyici o kadar yumuşak olmalı.', area: 'jant' },
  { id: 'motor', title: 'Motor bölmesi', lead: 'Motor bölmesinde az su, çok dikkat.', area: 'motor' },
];

export const QUESTIONS = [
  // ── Başlangıç ───────────────────────────────────────────────
  {
    id: 'areas',
    section: 'start',
    type: 'multi',
    required: true,
    title: 'Temizlenecek alanlar',
    options: [
      { value: 'ic', label: 'İç mekan', hint: 'Koltuk, torpido, paspas, cam içi', icon: '🪑' },
      { value: 'dis', label: 'Dış / Boya', hint: 'Yıkama, dekontaminasyon, pasta-cila, koruma', icon: '🚗' },
      { value: 'jant', label: 'Jant & Lastik', hint: 'Balata tozu, lastik yanağı, parlatıcı', icon: '🛞' },
      { value: 'motor', label: 'Motor bölmesi', hint: 'Toz alma, hafif yıkama, koruma', icon: '⚙️' },
    ],
  },
  {
    id: 'water',
    section: 'start',
    type: 'single',
    title: 'Su ve ekipman durumun',
    help: 'Yıkama yöntemi buna göre değişir.',
    showIf: (a) => ['dis', 'jant', 'motor'].some((x) => has(a, 'areas', x)),
    options: [
      { value: 'basincli', label: 'Basınçlı yıkama makinem var', hint: 'Köpük tabancası takılabilir' },
      { value: 'hortum', label: 'Sadece hortum ve kova', hint: 'Basınçlı makine yok' },
      { value: 'susuz', label: 'Su erişimim yok', hint: 'Otopark, site vb. — susuz/durulamasız yıkama' },
    ],
  },

  // ── İç mekan ────────────────────────────────────────────────
  {
    id: 'seats',
    section: 'ic',
    type: 'multi',
    required: true,
    title: 'Koltuk malzemesi',
    help: 'Karışıksa (ör. deri yan + kumaş orta) ikisini de seç.',
    options: [
      { value: 'kumas', label: 'Kumaş' },
      { value: 'deri', label: 'Gerçek deri' },
      { value: 'suni', label: 'Suni deri', hint: 'Vinil / leatherette' },
      { value: 'alcantara', label: 'Alcantara / süet' },
    ],
  },
  {
    id: 'steering',
    section: 'ic',
    type: 'single',
    title: 'Direksiyon kaplaması',
    options: [
      { value: 'deri', label: 'Deri' },
      { value: 'alcantara', label: 'Alcantara / süet' },
      { value: 'plastik', label: 'Plastik / poliüretan' },
    ],
  },
  {
    id: 'mats',
    section: 'ic',
    type: 'multi',
    required: true,
    title: 'Paspas malzemesi',
    options: [
      { value: 'kaucuk', label: 'Kauçuk / havuzlu' },
      { value: 'hali', label: 'Halı / tekstil' },
    ],
  },
  {
    id: 'carpet',
    section: 'ic',
    type: 'single',
    title: 'Taban halısı ve bagaj ne durumda?',
    options: [
      { value: 'hafif', label: 'Sadece toz/kırıntı var', hint: 'Süpürge yeter' },
      { value: 'lekeli', label: 'Lekeli / çok kirli', hint: 'Islak temizlik gerekir' },
    ],
  },
  {
    id: 'interiorIssues',
    section: 'ic',
    type: 'multi',
    title: 'Özel durumlar',
    help: 'Varsa işaretle, yoksa boş geç.',
    options: [
      { value: 'tuy', label: 'Evcil hayvan tüyü' },
      { value: 'koku', label: 'Kötü koku / sigara' },
      { value: 'leke', label: 'Koltukta leke', hint: 'Kahve, yiyecek, ter' },
      { value: 'tavan', label: 'Tavan döşemesi kirli' },
      { value: 'kum', label: 'Kum / yoğun toz', hint: 'Kış, plaj, şantiye' },
    ],
  },
  {
    id: 'surfaces',
    section: 'ic',
    type: 'multi',
    title: 'Hassas yüzeyler ve ekstralar',
    options: [
      { value: 'ekran', label: 'Dokunmatik ekran / dijital gösterge' },
      { value: 'piyano', label: 'Piano black (parlak siyah) paneller', hint: 'Çok kolay çizilir' },
      { value: 'uv', label: 'Plastiklere UV koruma uygula', hint: 'Mat, yağsız bitiş' },
    ],
  },

  // ── Dış / Boya ──────────────────────────────────────────────
  {
    id: 'ppf',
    section: 'dis',
    type: 'single',
    title: 'Boyada PPF (şeffaf koruma filmi) var mı?',
    options: [
      { value: 'yok', label: 'Yok / bilmiyorum' },
      { value: 'kismi', label: 'Kısmi', hint: 'Ön tampon, kaput, ayna vb.' },
      { value: 'tam', label: 'Tüm araç' },
    ],
  },
  {
    id: 'coating',
    section: 'dis',
    type: 'single',
    title: 'Boyada (veya PPF üstünde) koruma katmanı var mı?',
    options: [
      { value: 'yok', label: 'Yok / bilmiyorum' },
      { value: 'wax', label: 'Wax veya sealant', hint: 'Son birkaç ayda sürüldü' },
      { value: 'seramik', label: 'Seramik kaplama' },
    ],
  },
  {
    id: 'coatingFresh',
    section: 'dis',
    type: 'single',
    title: 'Seramik kaplama son 2 hafta içinde mi uygulandı?',
    help: 'Kaplama kürlenirken kimyasala hassastır.',
    showIf: (a) => a.coating === 'seramik',
    options: [
      { value: 'evet', label: 'Evet, yeni yapıldı' },
      { value: 'hayir', label: 'Hayır, daha eski' },
    ],
  },
  {
    id: 'dirt',
    section: 'dis',
    type: 'single',
    title: 'Araç ne kadar kirli?',
    options: [
      { value: 'hafif', label: 'Hafif toz' },
      { value: 'normal', label: 'Normal yol kiri' },
      { value: 'cok', label: 'Çok kirli', hint: 'Çamur, tuz, uzun süre yıkanmamış' },
    ],
  },
  {
    id: 'contaminants',
    section: 'dis',
    type: 'multi',
    title: 'Boyada inatçı kirler var mı?',
    options: [
      { value: 'bocek', label: 'Böcek kalıntısı / kuş pisliği' },
      { value: 'katran', label: 'Katran / zift lekeleri', hint: 'Genelde tampon altı, kapı altları' },
      { value: 'recine', label: 'Ağaç reçinesi' },
      { value: 'kirec', label: 'Kireç / su lekesi' },
    ],
  },
  {
    id: 'polish',
    section: 'dis',
    type: 'single',
    title: 'Pasta-cila yapılacak mı?',
    options: [
      { value: 'hayir', label: 'Hayır, sadece temizlik ve bakım' },
      { value: 'evet', label: 'Evet, çizik/hare giderilecek', hint: 'Polisaj makinesiyle' },
      { value: 'yeni', label: 'Yakın zamanda yapıldı', hint: 'Son 1-2 ay içinde' },
    ],
  },
  {
    id: 'deconDone',
    section: 'dis',
    type: 'single',
    title: 'Demir tozu + kil temizliği yapıldı mı?',
    help: 'Pasta-cila öncesi boya tamamen pürüzsüz olmalı. Yoksa ped kiri boyada sürükler.',
    showIf: (a) => a.polish === 'evet',
    options: [
      { value: 'hayir', label: 'Hayır, yapılmadı' },
      { value: 'evet', label: 'Evet, son yıkamada yapıldı' },
    ],
  },
  {
    id: 'feel',
    section: 'dis',
    type: 'single',
    title: 'Temiz boyaya elini ince bir poşet içinde sürt. Pürüzlü mü?',
    help: 'Kum gibi pürüz varsa boyaya gömülü kir var: dekontaminasyon gerekir.',
    showIf: (a) => a.polish !== 'evet',
    options: [
      { value: 'puruzlu', label: 'Pürüzlü' },
      { value: 'puruzsuz', label: 'Pürüzsüz, cam gibi' },
      { value: 'bilmiyorum', label: 'Bilmiyorum / şimdi bakamam' },
    ],
  },
  {
    id: 'protect',
    section: 'dis',
    type: 'single',
    title: 'Yıkamadan sonra koruma uygulayalım mı?',
    options: [
      { value: 'hayir', label: 'Hayır' },
      { value: 'sprey', label: 'Hızlı sprey koruma', hint: '15-20 dk, birkaç hafta dayanır' },
      { value: 'kalici', label: 'Uzun ömürlü koruma', hint: 'Wax / sealant / sprey seramik, aylarca' },
    ],
  },
  {
    id: 'exteriorExtras',
    section: 'dis',
    type: 'multi',
    title: 'Ekstralar',
    options: [
      { value: 'yagmur', label: 'Ön cama yağmur kaydırıcı' },
      { value: 'yagfilm', label: 'Camda yağ filmi / silecek izi var' },
      { value: 'trim', label: 'Dış plastikler solmuş / grileşmiş' },
      { value: 'far', label: 'Farlar matlaşmış / sararmış' },
    ],
  },

  // ── Jant & Lastik ───────────────────────────────────────────
  {
    id: 'wheelType',
    section: 'jant',
    type: 'single',
    title: 'Jant tipi',
    options: [
      { value: 'boyali', label: 'Boyalı alaşım', hint: 'En yaygın, gümüş/siyah/gri' },
      { value: 'elmas', label: 'Elmas kesim / parlak işlenmiş', hint: 'Yüzü parlak metal, şeffaf vernikli' },
      { value: 'krom', label: 'Krom' },
      { value: 'mat', label: 'Mat boyalı veya seramik kaplı' },
      { value: 'celik', label: 'Çelik jant (jant kapaklı)' },
    ],
  },
  {
    id: 'brakeDust',
    section: 'jant',
    type: 'single',
    title: 'Balata tozu ne kadar?',
    options: [
      { value: 'hafif', label: 'Hafif' },
      { value: 'yogun', label: 'Yoğun', hint: 'Siyah/kahverengi, yapışmış birikinti' },
    ],
  },
  {
    id: 'tireIssues',
    section: 'jant',
    type: 'multi',
    title: 'Lastik ve çamurluk',
    options: [
      { value: 'kahve', label: 'Lastik yanakları kahverengi', hint: 'Eski parlatıcı / lastik yaşlanması' },
      { value: 'camurluk', label: 'Çamurluk içlerini de temizle' },
    ],
  },
  {
    id: 'tireShine',
    section: 'jant',
    type: 'single',
    title: 'Lastik parlatıcı',
    options: [
      { value: 'yok', label: 'İstemiyorum' },
      { value: 'saten', label: 'Doğal / saten görünüm', hint: 'Su bazlı, sıçratmaz' },
      { value: 'parlak', label: 'Islak, parlak görünüm', hint: 'Solvent bazlı, daha dayanıklı' },
    ],
  },

  // ── Motor ───────────────────────────────────────────────────
  {
    id: 'motorMode',
    section: 'motor',
    type: 'single',
    title: 'Motor bölmesini nasıl temizleyelim?',
    options: [
      { value: 'kuru', label: 'Sadece fırça + nemli bez', hint: 'En güvenli yöntem' },
      { value: 'islak', label: 'Su ile hafif yıkama', hint: 'Daha kirli motorlar için' },
    ],
  },
];

export function isSectionActive(section, answers) {
  if (section.always) return true;
  return has(answers, 'areas', section.area);
}

export function visibleQuestions(sectionId, answers) {
  return QUESTIONS.filter((q) => q.section === sectionId && (!q.showIf || q.showIf(answers)));
}

export function isAnswered(q, answers) {
  const v = answers[q.id];
  if (q.type === 'single') return typeof v === 'string' && v.length > 0;
  if (q.required) return Array.isArray(v) && v.length > 0;
  return true;
}

export function labelOf(qid, value) {
  const q = QUESTIONS.find((x) => x.id === qid);
  const o = q && q.options.find((x) => x.value === value);
  return o ? o.label : value;
}
