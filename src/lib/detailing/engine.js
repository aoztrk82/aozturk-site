// Cevaplardan adım adım plan, uyarılar ve malzeme listesi üretir.
import { PRODUCTS } from './products.js';

const slug = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export function buildPlan(a) {
  const areas = new Set(a.areas || []);
  const ic = areas.has('ic');
  const dis = areas.has('dis');
  const jant = areas.has('jant');
  const motor = areas.has('motor');
  const list = (id) => (Array.isArray(a[id]) ? a[id] : []);
  const inList = (id, v) => list(id).includes(v);

  const water = a.water || 'hortum';
  const susuz = water === 'susuz';
  const basincli = water === 'basincli';

  // Dış
  const ppf = dis ? a.ppf || 'yok' : 'yok';
  const ppfAny = ppf === 'kismi' || ppf === 'tam';
  const coating = dis ? a.coating || 'yok' : 'yok';
  const fresh = coating === 'seramik' && a.coatingFresh === 'evet';
  const polishWanted = dis && a.polish === 'evet';
  // Tam PPF'li araçta pasta yapılacak boyalı panel yok → pasta-cila plandan çıkar
  const polish = polishWanted && ppf !== 'tam';
  const dirt = a.dirt || 'normal';
  const protect = dis ? a.protect || 'hayir' : 'hayir';

  // Dekontaminasyon kararı
  let decon = 'yok'; // 'yok' | 'tam' | 'belirsiz'
  if (dis && !fresh) {
    if (polishWanted) decon = a.deconDone === 'evet' ? 'yok' : 'tam';
    else if (a.feel === 'puruzlu') decon = 'tam';
    else if (a.feel === 'bilmiyorum') decon = 'belirsiz';
  }

  const warnings = [];
  const phases = [];
  const productIds = new Set();
  let current = null;

  const warn = (level, text) => warnings.push({ level, text });
  const phase = (id, title, icon) => {
    current = { id, title, icon, steps: [] };
    phases.push(current);
  };
  const step = (title, bullets, products = [], min = 10, extra = {}) => {
    for (const p of products) {
      if (!PRODUCTS[p]) throw new Error(`Bilinmeyen ürün: ${p}`);
      productIds.add(p);
    }
    current.steps.push({
      id: `${current.id}-${slug(title)}`,
      title,
      bullets: bullets.filter(Boolean),
      products,
      min,
      ...extra,
    });
  };

  // ── Uyarılar ────────────────────────────────────────────────
  if (fresh && polish)
    warn('danger', 'Seramik kaplama yeni yapılmış: pasta-cila bu kaplamayı tamamen söker. Bir hata olmadığından emin değilsen pasta-cila yapma.');
  if (ppf === 'tam' && polishWanted)
    warn(
      'danger',
      'Araç tamamen PPF\'li: pasta-cila uygulanmaz, film incelir ya da yırtılır. Bu yüzden pasta-cila plandan çıkarıldı. PPF\'teki ince çizikler çoğu zaman ısıyla (güneş, ılık su) kendiliğinden kapanır; derin hasarda film değişir.',
    );
  if (ppf === 'kismi' && polish)
    warn('danger', 'PPF üzerine pasta yapılmaz, film incelir ya da yırtılır. PPF\'li alanları bantla, sadece boyalı panellerde çalış. PPF\'teki ince çizikler çoğu zaman ısıyla (güneş, ılık su) kendiliğinden kapanır.');
  if (susuz && dis && dirt === 'cok')
    warn('danger', 'Çok kirli araçta susuz yıkama boyayı çizer. Önce self-servis yıkamada bol suyla durulat, sonra bu planı uygula.');
  if (coating === 'seramik' && polish && !fresh)
    warn('warn', 'Pasta-cila mevcut seramik kaplamayı söker. İşlemden sonra kaplamayı yenile (sprey seramik ya da profesyonel kaplama).');
  if (coating === 'wax' && polish)
    warn(
      'info',
      `Pasta-cila mevcut wax/sealant katmanını siler.${protect !== 'hayir' ? ' Plan sonunda koruma adımı var.' : ''}`,
    );
  if (polish && protect === 'hayir')
    warn('warn', 'Pasta-cila sonrası boya tamamen korumasız kalır. En azından hızlı sprey koruma uygulamanı öneririm.');
  if (dis && a.polish === 'yeni' && coating === 'yok' && protect === 'hayir')
    warn('info', 'Boya yeni cilalanmış ama üstünde koruma yok. Parlaklığın uzun sürmesi için bir koruma katmanı eklemeyi düşün.');
  if (polish && susuz)
    warn('warn', 'Pasta-cila öncesi bol suyla yıkama ve dekontaminasyon şart. Susuz yıkama yeterli değil; bu işi su olan bir yerde yap.');
  if (fresh)
    warn('warn', 'Seramik kaplama ilk 2 hafta kürlenir: sadece su ve pH nötr şampuan. Demir tozu sökücü, katran sökücü, kil, APC ve bakım spreyi kullanma. Bu adımlar plandan çıkarıldı.');
  if (ppfAny)
    warn('info', 'PPF: basınçlı suyu film kenarlarına dik tutma, en az 30 cm uzaktan yıka. Karnauba wax ve agresif solventler filmi sarartabilir.');
  if (jant && ['elmas', 'krom', 'mat'].includes(a.wheelType))
    warn('warn', 'Bu jant tipinde asitli ya da güçlü alkali jant temizleyici kalıcı leke bırakır. Sadece pH nötr ürün ve yumuşak fırça kullan.');
  if (susuz && jant && a.brakeDust === 'yogun')
    warn('warn', 'Yoğun balata tozu su olmadan temizlenmez, bezle silmek jantı çizer. Jantları su olan bir yerde yıka.');
  if (susuz && motor && a.motorMode === 'islak')
    warn('info', 'Su erişimi olmadığı için motor bölmesi kuru yöntemle planlandı.');
  if (ic) {
    const delicate = [
      (inList('seats', 'deri') || a.steering === 'deri') && 'deri',
      inList('surfaces', 'ekran') && 'ekran',
      inList('surfaces', 'piyano') && 'piano black',
    ].filter(Boolean);
    if (delicate.length) {
      const names = delicate.length > 1 ? `${delicate.slice(0, -1).join(', ')} ve ${delicate.at(-1)}` : delicate[0];
      const cap = names.charAt(0).toLocaleUpperCase('tr') + names.slice(1);
      warn('info', `${cap} yüzeylerde APC, alkol ve cam temizleyici kullanma.`);
    }
  }
  if (dis || jant || motor)
    warn('info', 'Gölgede ve soğuk panelde çalış. Güneşte ürünler hızla kurur ve leke bırakır.');

  // ── 1. Hazırlık ─────────────────────────────────────────────
  phase('hazirlik', 'Hazırlık', '🧰');
  step(
    'Ortamı ve malzemeleri hazırla',
    [
      (dis || jant || motor) && 'Gölge ya da kapalı alan seç. Kaportaya dokun: ılık bile olmamalı.',
      'Bezleri ayır: jant, boya, iç ve cam için ayrı bez kullan (renklerine göre ayırmak kolaylaştırır).',
    ],
    ['mf'],
    10,
  );
  const prepStep = current.steps[0];

  if (ic) {
    step(
      'Aracı boşalt',
      ['Kişisel eşyaları, çöpleri ve bagajdakileri çıkar.', 'Paspasları dışarı al. Önce onları yıka ki sen diğer işleri yaparken kurusunlar.'],
      [],
      10,
    );
    const mats = list('mats');
    if (mats.includes('kaucuk'))
      step(
        'Kauçuk paspasları yıka',
        [
          'Silkele, APC\'yi (1:10) püskürt ve fırçayla ov.',
          susuz ? 'Su yoksa nemli mikrofiberle birkaç kez sil.' : 'Bol suyla durula.',
          'Dik olarak kurumaya bırak.',
          'Paspaslara parlatıcı sürme: pedal altında ayak kayar.',
        ],
        ['apc', 'haliFirca'],
        10,
      );
    if (mats.includes('hali'))
      step(
        'Halı paspasları temizle',
        [
          'Bir yere vurarak kumu dök, iki taraftan süpür.',
          'Döşeme temizleyiciyi püskürt, fırçayla köpürt.',
          'Ekstraktörle çek ya da temiz nemli mikrofiberle bastırarak kiri al.',
          'Tamamen kurumadan araca koyma. Nemli halı küf kokusu yapar.',
        ],
        ['doseme', 'haliFirca', 'supurge'],
        20,
      );
  }

  // ── 2. Jant & Lastik ────────────────────────────────────────
  if (jant) {
    phase('jant', 'Jant & Lastik', '🛞');
    const wt = a.wheelType || 'boyali';
    const sensitive = ['elmas', 'krom', 'mat'].includes(wt);
    step(
      'Jantları temizle',
      [
        'Jantlar ve fren diskleri soğuk olmalı. Sürüşten yeni geldiysen bekle.',
        'Tek tek ilerle: bir tekeri bitirip sonrakine geç ki ürün kurumasın.',
        wt === 'celik' && 'Jant kapaklarını çıkar, ayrı yıka. Çelik jantı APC (1:4) ile de temizleyebilirsin.',
        'pH nötr jant temizleyiciyi jantın tamamına püskürt, 2-3 dk beklet ama kurutma.',
        sensitive
          ? 'Sadece yumuşak fırça kullan: önce jant içi, sonra bijon yuvaları, en son yüz.'
          : 'Jant içi fırçasıyla iç kısmı, bijon fırçasıyla bijon yuvalarını, yumuşak fırçayla yüzeyi fırçala.',
        susuz ? 'Su yoksa ıslak bezle al, kirlenen bezi hemen değiştir.' : 'Bol suyla durula.',
        wt === 'mat' && 'Mat janta wax ya da parlatıcı sürme, matlığı bozar.',
      ],
      ['jant', 'jantFirca', 'jantKova', 'koruyucuEldiven'],
      30,
    );
    if (a.brakeDust === 'yogun')
      step(
        'Demir tozu sökücü uygula',
        [
          'Islak ve temiz janta demir tozu sökücüyü püskürt.',
          'Morumsu akıntı başlayınca (3-5 dk) fırçayla geç.',
          sensitive ? 'Bu jant tipinde kısa tut, kesinlikle kurumasına izin verme.' : 'Kurumasına izin verme.',
          'Bol suyla durula. Gerekirse işlemi tekrarla.',
        ],
        ['demir', 'jantFirca', 'koruyucuEldiven'],
        15,
      );
    step(
      'Lastik yanaklarını fırçala',
      [
        'Lastik temizleyiciyi (ya da 1:4 APC) yanaklara püskürt.',
        'Sert fırçayla ov. Köpük kahverengi çıkıyorsa durula ve tekrarla.',
        inList('tireIssues', 'kahve') && 'Kahverengileşmiş lastikte 2-3 tur gerekir. Köpük beyaz çıkınca lastik temizdir.',
        'Temiz yanak, parlatıcının eşit tutunmasını sağlar.',
      ],
      ['lastikTemiz', 'lastikFirca'],
      15,
    );
    if (inList('tireIssues', 'camurluk'))
      step(
        'Çamurluk içlerini temizle',
        ['APC\'yi (1:4) çamurluk içine bolca püskürt.', 'Uzun saplı fırçayla ov, bol suyla durula.'],
        ['apc', 'camurlukFirca'],
        15,
      );
  }

  // ── 3. Motor bölmesi ────────────────────────────────────────
  if (motor) {
    phase('motor', 'Motor bölmesi', '⚙️');
    const mode = susuz ? 'kuru' : a.motorMode || 'kuru';
    if (mode === 'kuru') {
      step(
        'Toz ve yaprakları al',
        ['Motor tamamen soğuk olmalı.', 'Cam altı ızgarasındaki yaprakları topla, tozu fırçayla ya da süpürgeyle al.'],
        ['detayFirca', 'supurge'],
        10,
      );
      step(
        'Yüzeyleri sil',
        [
          'APC\'yi (1:10) doğrudan motora değil, beze ya da fırçaya sık.',
          'Plastik kapakları, hortumları ve kaput içini sil.',
          'Akü kutupları ve elektrik soketlerinin üzerine ürün sıkma.',
        ],
        ['apc', 'detayFirca', 'mf'],
        20,
      );
    } else {
      step(
        'Elektrik aksamını koru',
        ['Motor tamamen soğuk olmalı.', 'Hava girişi, sigorta kutusu, alternatör ve açık soketleri poşetle ört.'],
        ['poset'],
        10,
      );
      step(
        'Köpürt ve fırçala',
        ['APC\'yi (1:10) kirli alanlara püskürt, 1-2 dk beklet.', 'Detay fırçasıyla ov.'],
        ['apc', 'detayFirca', 'koruyucuEldiven'],
        15,
      );
      step(
        'Hafifçe durula ve kurut',
        [
          'Hortumla düşük basınçla, yağmur gibi durula.',
          basincli && 'Basınçlı makineyi elektrik aksamına ve soketlere asla tutma.',
          'Mikrofiberle ya da hava tabancasıyla kurula, poşetleri çıkar.',
          'Motoru 5-10 dk rölantide çalıştırarak kalan nemi at.',
        ],
        ['mf'],
        15,
      );
    }
    step(
      'Plastikleri koru',
      ['Su bazlı motor koruyucuyu aplikatörle ince sür, fazlasını sil.', 'Kayışlara ve sıcak egzoz parçalarına sürme.'],
      ['motorKoruma', 'aplikator'],
      10,
    );
  }

  // ── 4. Dış yıkama ───────────────────────────────────────────
  if (dis) {
    phase('yikama', 'Dış yıkama', '🫧');
    const protectedPaint = ppfAny || coating !== 'yok';

    if (inList('contaminants', 'bocek') && !fresh)
      step(
        'Böcek ve kuş pisliğini yumuşat',
        [
          'Ürünü kuru boyadaki kalıntıya sık, 1-2 dk beklet. Kurumasına izin verme.',
          'Yıkamayla birlikte kendiliğinden çıkar. Asla kazıma.',
          'Kuş pisliği boyayı yakar: sonraki seferlerde beklemeden temizle.',
        ],
        ['bocek'],
        5,
      );

    if (susuz) {
      step(
        'Susuz yıkama',
        [
          'Kovaya durulamasız yıkama solüsyonunu talimata göre hazırla, içine 8-10 mikrofiber bez at.',
          'Bir paneli (yarım kaput gibi) solüsyonla bolca ıslat.',
          'Katlanmış bezi bastırmadan, tek yönde çek. Her geçişte bezin temiz bir yüzünü kullan.',
          'Kirlenen bezi kovaya geri sokma, ayrı bir yere at.',
          'Paneli hemen kuru bezle kurula, sonraki panele geç. Yukarıdan aşağıya ilerle, en kirli alt kısımlar en sona.',
        ],
        ['rinseless', 'kova2', 'mf', 'kurulama'],
        50,
      );
    } else {
      step(
        'Ön durulama',
        [
          'Yukarıdan aşağıya, gevşek kiri ve kumu at.',
          basincli ? 'Boyaya en az 30 cm uzaktan, geniş açılı uçla tut.' : 'Hortumla bol su kullan.',
          ppfAny && 'PPF kenarlarına suyu dik tutma.',
        ],
        basincli ? ['basincli'] : [],
        10,
      );
      if (basincli || dirt === 'cok') {
        const foamNote = protectedPaint
          ? 'Koruma katmanın olduğu için pH nötr köpük seç.'
          : dirt === 'cok'
            ? 'Koruma yoksa ve araç çok kirliyse güçlü (alkali) köpük kullanabilirsin.'
            : 'pH nötr köpük her zaman güvenli tercihtir.';
        step(
          dirt === 'hafif' ? 'Köpük ön yıkama (isteğe bağlı)' : 'Köpük ön yıkama',
          [
            basincli ? 'Köpük tabancasıyla aşağıdan yukarıya köpükle.' : 'Pompalı spreyle köpüğü aşağıdan yukarıya uygula.',
            'Köpük 3-5 dk kiri yumuşatsın. Kurumasına izin verme.',
            'Yukarıdan aşağıya iyice durula.',
            foamNote,
          ],
          basincli ? ['snowfoam', 'kopukTabanca'] : ['snowfoam', 'pompaSprey'],
          10,
          dirt === 'hafif' ? { optional: true } : {},
        );
      }
      step(
        'İki kova yöntemiyle yıka',
        [
          'Bir kovaya şampuanlı su, diğerine temiz su koy. İkisinin dibine de ızgara yerleştir.',
          'Yukarıdan aşağıya, panel panel, düz çizgilerle yıka. Dairesel hareket yapma.',
          'Her panelden sonra eldiveni önce temiz su kovasında çalkala, sonra şampuana daldır.',
          'Kapı altları ve tamponlar için ikinci eldiveni kullan.',
          ppfAny && 'PPF\'li yüzeyde bastırmadan, hafif el.',
          fresh && 'Kaplama kürleniyor: sadece pH nötr şampuan, en hafif el.',
        ],
        ['sampuan', 'kova2', 'eldivenYikama'],
        30,
      );
      step(
        'Durula',
        ['Yukarıdan aşağıya iyice durula.', 'Son turda nozulu çıkarıp akan suyla durularsan panellerde daha az su kalır.'],
        [],
        5,
      );
    }

    // ── 5. Dekontaminasyon ──
    const tar = inList('contaminants', 'katran');
    const sap = inList('contaminants', 'recine');
    const lime = inList('contaminants', 'kirec');
    if (!fresh && (decon !== 'yok' || tar || sap || lime)) {
      phase('dekon', 'Dekontaminasyon', '🧲');
      if (decon !== 'yok')
        step(
          'Demir tozu sökücü',
          [
            susuz && 'Bu ürün durulama ister. Su yoksa bu adımı atla ya da su olan bir yerde yap.',
            'Yıkanmış, hâlâ ıslak boyaya püskürt.',
            '3-5 dk bekle. Mor akıntılar boyaya gömülmüş demir parçacıklarıdır.',
            'Kurumasına izin verme. Gerekirse bölüm bölüm çalış.',
            'Bol suyla durula.',
            ppfAny && 'PPF\'te güvenle kullanılır, sadece uzun bekletme.',
          ],
          ['demir', 'koruyucuEldiven'],
          20,
        );
      if (tar)
        step(
          'Katranı temizle',
          [
            'Katran sökücüyü lekelere sık (ya da beze döküp bastır), 1-2 dk beklet.',
            'Kahverengi lekeler eriyince yumuşak bezle sil, ovma.',
            'Bölgeyi tekrar şampuanla yıka. Solvent kalıntısı korumanın tutunmasını engeller.',
            ppfAny && 'PPF\'te önce küçük bir alanda dene, uzun bekletme.',
          ],
          ['katran', 'mf', 'koruyucuEldiven'],
          15,
        );
      if (sap)
        step(
          'Ağaç reçinesini çöz',
          ['Panel temizleyiciyle (IPA) ıslattığın bezi reçinenin üstünde 30-60 sn tut.', 'Yumuşayınca hafifçe sil. Tırnakla kazıma.'],
          ['ipa', 'mf'],
          10,
        );
      if (lime)
        step(
          'Kireç / su lekelerini al',
          [
            'Serin panele, küçük alanlarda uygula. 30-60 sn\'den fazla bekletme.',
            'Bezle sil ve durula.',
            coating === 'seramik' && 'Seramikli araçta kaplamayla uyumlu ürünü seç.',
            'Lekeler gitmiyorsa boyaya işlemiştir, cila gerekir.',
          ],
          ['kirec', 'mf'],
          15,
        );
      if (decon !== 'yok') {
        const bullets = [];
        if (decon === 'belirsiz')
          bullets.push('Önce ince poşetle boyayı yokla. Pürüzsüzse bu adımı atla.');
        if (coating === 'seramik' && !polish)
          bullets.push('Kil seramik kaplamayı aşındırabilir. Sadece demir tozundan sonra hâlâ pürüz varsa yap.');
        bullets.push(
          'Kili yassılaştır, paneli kaydırıcıyla bolca ıslat (yoksa şampuanlı su).',
          'Kili bastırmadan düz çizgilerle sür. Ses ve his pürüzsüzleşince sonraki alana geç.',
          'Kili sık sık katla, yere düşerse at.',
        );
        if (ppfAny) bullets.push('PPF\'te ince kil, çok kaydırıcı ve hafif baskı. Kil eldiveni filmde iz bırakabilir.');
        if (!polish) bullets.push('Kil koyu renkli boyada çok hafif hare bırakabilir. Sonrasında koruma uygulamak iyi olur.');
        bullets.push(susuz ? 'Bitince bezle sil.' : 'Bitince durula.');
        step(decon === 'belirsiz' ? 'Kil uygulaması (gerekirse)' : 'Kil uygulaması', bullets, ['kil', 'kilKaydirici'], 40,
          decon === 'belirsiz' ? { optional: true } : {});
      }
    }

    if (!susuz) {
      phase('kurulama', 'Kurulama', '💨');
      step(
        'Kurula',
        [
          'Büyük havluyu panele ser ve çek ya da bastırarak kurula. Sürterek ovma.',
          'Ayna, çıta, kapı kolu ve amblemlerin arasındaki suyu hava tabancasıyla üfle. Yoksa sonradan akıp iz bırakır.',
          'Kapıları açıp eşikleri ve kapı içlerini nemli bezle sil.',
          coating === 'seramik' && !fresh && !polish && protect !== 'hayir' && 'SiO2 bakım spreyini kurularken de kullanabilirsin.',
        ],
        ['kurulama', 'mf'],
        20,
      );
    }

    // ── 6. Pasta-cila ──
    if (polish) {
      phase('polisaj', 'Pasta & Cila', '✨');
      step(
        'Boyayı incele ve maskele',
        [
          'Kontrol lambasıyla boyaya açılı bak; çizik ve hareleri gör.',
          'Plastik parçaları, kauçuk contaları, amblemleri ve kenarları bantla.',
          ppfAny && 'PPF\'li alanların tamamını bantla. Bu panellere ped değmemeli.',
        ],
        ['lamba', 'bant'],
        20,
      );
      step(
        'Test alanı yap',
        [
          '40x40 cm\'lik bir alanda önce en yumuşak yöntemi dene: cila + yumuşak ped.',
          'Sonuç yetmezse pasta + sert pede geç. Her zaman en az aşındıran yöntemle başla.',
        ],
        ['makine', 'pedler'],
        15,
      );
      step(
        'Pasta',
        [
          'Pede 4-5 nohut tanesi kadar pasta koy, makine kapalıyken panele değdir.',
          'Düşük devirde yay, sonra orta devirde 4-6 tur yatay ve dikey (çapraz) geç. Hafif ve sabit baskı uygula.',
          'Kalıntıyı yumuşak bezle sil, lambayla kontrol et.',
          'Kenarlarda ve köşelerde boya incedir. Orada dikkatli ol ve uzun durma.',
          'Pedi sık sık fırçayla ya da bezle temizle.',
        ],
        ['pasta', 'makine', 'pedler', 'mfYumusak'],
        120,
      );
      step(
        'Cila',
        ['Yumuşak pedle aynı yöntemi tekrarla, daha hafif baskı uygula.', 'Pastanın bıraktığı matlık gider, derin parlaklık gelir.'],
        ['cila', 'pedler', 'mfYumusak'],
        60,
      );
      step(
        'Panel temizliği',
        ['Panel temizleyiciyi (IPA) beze sık, tüm paneli sil.', 'Cila yağları kalırsa koruma tutunmaz.', 'Bantları sök.'],
        ['ipa', 'mfYumusak'],
        15,
      );
    }

    // ── 7. Koruma ──
    if (protect !== 'hayir' && !fresh) {
      phase('koruma', 'Koruma', '🛡️');
      const coatingIntact = coating === 'seramik' && !polish;
      if (coatingIntact) {
        step(
          'Seramik kaplamayı tazele',
          [
            'SiO2 bakım spreyini bir beze ya da panele 2-3 fıs sık.',
            'Panel panel yay, ikinci kuru bezle parlat.',
            'Ana kaplama zaten var. Üstüne wax sürmek su itici etkiyi azaltır, gerek yok.',
          ],
          ['sio2', 'mfYumusak'],
          25,
        );
      } else {
        const ppfOnly = ppf === 'tam';
        const prod = ppfOnly ? 'ppfKoruma' : protect === 'sprey' ? 'spreyKoruma' : 'wax';
        const isWax = prod === 'wax';
        step(
          ppfOnly ? 'PPF koruma spreyi' : isWax ? 'Wax / sealant uygula' : 'Sprey koruma uygula',
          isWax
            ? [
                polish && 'Pasta-cila sonrası en iyi seçenek sealant ya da sprey seramiktir; karnauba wax daha kısa ömürlüdür.',
                'Aplikatöre az ürün al, panel panel çok ince bir kat sür. Kalın kat daha iyi koruma yapmaz, sadece zor silinir.',
                'Ürünün yazdığı süre kadar beklet (genelde 5-15 dk).',
                'Yumuşak mikrofiberle sil, ikinci temiz bezle parlat.',
                'Plastik ve kauçuk parçalara bulaştırma, beyaz iz bırakır.',
                ppf === 'kismi' && 'PPF\'li bölgelerde PPF uyumlu sprey kullan.',
              ]
            : [
                'Kuru ya da hafif nemli panele 2-3 fıs sık.',
                'Bir bezle yay, ikinci kuru bezle parlat.',
                'Panel panel ilerle, ürün kurumadan sil.',
                ppf === 'kismi' && !ppfOnly && 'PPF\'li bölgelerde PPF uyumlu sprey kullan.',
              ],
          [prod, 'mfYumusak', ...(isWax ? ['aplikator'] : []), ...(ppf === 'kismi' ? ['ppfKoruma'] : [])],
          isWax ? 45 : 20,
        );
      }
    }

    // ── 8. Cam ve dış detaylar ──
    phase('dis-detay', 'Camlar ve dış detaylar', '🔍');
    const extras = list('exteriorExtras');
    if (extras.includes('yagfilm'))
      step(
        'Camdaki yağ filmini al',
        [
          'Cam polish ürününü aplikatörle dairesel hareketlerle çalış.',
          'Sil ya da durula. Su cama ince bir tabaka hâlinde yayılıyorsa (boncuklanmıyorsa) temizdir.',
        ],
        ['yagFilm', 'aplikator'],
        20,
      );
    step(
      'Dış camlar',
      [
        'Amonyaksız cam temizleyiciyi bir beze sık, camı sil.',
        'İkinci kuru cam beziyle iz kalmayacak şekilde parlat.',
        'Silecek lastiklerini nemli bezle sil.',
      ],
      ['cam', 'mfCam'],
      10,
    );
    if (extras.includes('yagmur'))
      step(
        'Yağmur kaydırıcı',
        [
          'Cam temiz, kuru ve yağsız olmalı.',
          'Talimata göre ince kat sür, kuruyunca oluşan bulanıklığı sil.',
          'Genelde 24 saat silecek kullanma ve camı yıkama (ürüne göre).',
        ],
        ['yagmur', 'aplikator', 'mfCam'],
        20,
      );
    if (extras.includes('trim'))
      step(
        'Dış plastikleri yenile',
        [
          'Plastik temiz ve kuru olmalı. Kenarlardaki boyayı bantla.',
          'Aplikatörle ince bir kat sür, fazlasını bezle al.',
          'Kurumadan su değmesin.',
        ],
        ['trim', 'aplikator', 'bant'],
        20,
      );
    if (extras.includes('far'))
      step(
        'Farları parlat',
        [
          'Farın etrafını iki kat bantla.',
          'Setteki zımpara sırasına uy, ıslak zımparala.',
          'Cila ile berraklaştır.',
          'Sonunda mutlaka UV koruma uygula. Korumasız far birkaç ayda tekrar sararır.',
        ],
        ['farKit', 'bant'],
        60,
      );
  }

  // ── 9. İç mekan ─────────────────────────────────────────────
  if (ic) {
    phase('ic', 'İç mekan', '🪑');
    const issues = list('interiorIssues');
    const seats = list('seats');
    const surfaces = list('surfaces');
    const stainCarpet = a.carpet === 'lekeli';

    step(
      'Kuru temizlik (yukarıdan aşağıya)',
      [
        'Sıra: tavan, torpido ve kapılar, koltuklar, en son taban. Toz hep aşağı düşer.',
        'Havalandırma ızgaralarını, dikişleri ve boşlukları fırçayla süpürge ucuna doğru süpür.',
        'Koltukları en öne ve en arkaya alarak ray altlarını süpür.',
        issues.includes('kum') && 'Kumu yüzeye çıkarmak için halıyı fırçayla döv. Boşlukları hava tabancasıyla üfle, iki tur süpür.',
      ],
      ['supurge', 'detayFirca', ...(issues.includes('kum') ? ['hava'] : [])],
      issues.includes('kum') ? 45 : 30,
    );
    if (issues.includes('tuy'))
      step(
        'Evcil hayvan tüylerini topla',
        ['Kauçuk fırçayla halı ve kumaşı tek yönde tara. Tüyler topaklanır.', 'Topakları süpür.'],
        ['tuyFirca', 'supurge'],
        20,
      );
    if (issues.includes('tavan'))
      step(
        'Tavan döşemesi',
        [
          'Ürünü asla tavana doğrudan sıkma. Beze az miktar sık.',
          'Hafif hafif bastırarak sil. Ovma.',
          'Tavan ıslanırsa yapıştırıcısı çözülür ve sarkar.',
          issues.includes('koku') && 'Sigara isi en çok tavanda birikir. Bezi sık sık değiştir.',
        ],
        ['doseme', 'mf'],
        20,
      );
    step(
      'Torpido, konsol ve kapı panelleri',
      [
        'İç temizleyiciyi yüzeye değil beze sık, böylece cama ve ekrana sıçramaz.',
        'Düğmeleri, ızgaraları ve dikiş yerlerini detay fırçasıyla temizle.',
        'Vites topuzu, el freni, kapı kolları ve kemer tokaları gibi sık dokunulan yerleri unutma.',
      ],
      ['icTemiz', 'mf', 'detayFirca'],
      25,
    );
    if (surfaces.includes('piyano'))
      step(
        'Piano black yüzeyler',
        [
          'Sadece temiz, yumuşak mikrofiber ve iç temizleyici kullan.',
          'Bastırmadan, tek yönde sil.',
          'Kuru bezle silme: toz zımpara gibi çizer.',
        ],
        ['mfYumusak', 'icTemiz'],
        5,
      );
    if (surfaces.includes('ekran'))
      step(
        'Ekran ve dijital gösterge',
        [
          'Ekran kapalıyken çalış.',
          'Yumuşak mikrofiberi kuru ya da saf suyla hafif nemli kullan.',
          'APC, alkol ve cam temizleyici anti-yansıma katmanını bozar.',
        ],
        ['mfYumusak'],
        5,
      );

    // Koltuklar
    if (seats.includes('kumas'))
      step(
        'Kumaş koltuklar',
        [
          'Döşeme temizleyiciyi püskürt ama ıslatma. Az ürün yeter.',
          'Fırçayla köpürt, temiz nemli mikrofiberle bastırarak kiri al.',
          'Ekstraktör varsa temiz suyla çekerek kalıntıyı al.',
          'Kapılar açıkken iyice kurumaya bırak.',
        ],
        ['doseme', 'haliFirca', 'mf', ...(issues.includes('leke') || stainCarpet ? ['ekstraktor'] : [])],
        40,
      );
    if (issues.includes('leke'))
      step(
        'Koltuk lekeleri',
        [
          'Enzimli leke çıkarıcıyı lekeye sık, 5 dk beklet.',
          'Dıştan içe doğru bezle bastırarak al. Ovarsan leke yayılır.',
          'Gerekirse tekrarla.',
          (seats.includes('deri') || seats.includes('alcantara')) && 'Deri ve alcantarada önce görünmeyen bir yerde dene.',
        ],
        ['leke', 'mf'],
        15,
      );
    if (seats.includes('deri')) {
      step(
        'Deri koltukları temizle',
        [
          'Deri temizleyiciyi fırçaya sık. Delikli (havalandırmalı) deride ürün deliklere dolmasın.',
          'Panel panel, yumuşak fırçayla dikiş ve damarları köpürt.',
          'Köpüğü hemen mikrofiberle al.',
          'Bez kirleniyorsa bir tur daha yap. Parlayan deri kirli deridir, temiz deri mattır.',
        ],
        ['deriTemiz', 'deriFirca', 'mf'],
        40,
      );
      step(
        'Deri bakım',
        ['Bakım kremini aplikatörle çok ince sür.', '10-15 dk sonra kuru bezle fazlasını al. Yapışkanlık kalmamalı.'],
        ['deriBakim', 'aplikator', 'mfYumusak'],
        15,
      );
    }
    if (seats.includes('suni'))
      step(
        'Suni deri koltuklar',
        [
          `${seats.includes('deri') ? 'Deri temizleyiciyi' : 'İç temizleyiciyi'} fırçaya sık, yumuşakça fırçala, mikrofiberle al.`,
          'Suni deriye bakım kremi gerekmez. İstersen UV korumalı iç koruyucu sürebilirsin.',
        ],
        [seats.includes('deri') ? 'deriTemiz' : 'icTemiz', 'deriFirca', 'mf'],
        25,
      );
    if (seats.includes('alcantara'))
      step(
        'Alcantara / süet koltuklar',
        [
          'Ürünü yüzeye değil beze ya da fırçaya sık. Alcantara ıslanmayı sevmez.',
          'Hafifçe sil, bastırma.',
          'Kuruyunca süet fırçasıyla tüyleri tek yönde kaldır.',
        ],
        ['alcantara', 'susetFirca', 'mf'],
        30,
      );

    // Direksiyon
    const sw = a.steering || 'plastik';
    step(
      'Direksiyon',
      sw === 'deri'
        ? [
            'El yağı biriktiği için en kirli yüzeydir.',
            'Deri temizleyiciyi fırçaya sık, iyice köpürt, bezle al. Bez temiz çıkana kadar tekrarla.',
            'Bakım kremini çok ince sür ya da hiç sürme. Direksiyon kaygan olmamalı.',
          ]
        : sw === 'alcantara'
          ? [
              'El yağıyla parlamış ve keçeleşmiş olabilir.',
              'Alcantara temizleyiciyi beze sık, hafifçe sil.',
              'Kuruyunca süet fırçasıyla tüyleri kaldır.',
            ]
          : ['İç temizleyiciyi beze sık, sil. Dikişleri detay fırçasıyla temizle.', 'Kaygan bırakan parlatıcı ya da koruyucu sürme.'],
      sw === 'deri'
        ? ['deriTemiz', 'deriFirca', 'mf']
        : sw === 'alcantara'
          ? ['alcantara', 'susetFirca', 'mf']
          : ['icTemiz', 'detayFirca', 'mf'],
      10,
    );

    if (stainCarpet)
      step(
        'Taban halısı ve bagaj',
        [
          'Döşeme temizleyiciyi püskürt, fırçayla köpürt.',
          'Ekstraktörle çek ya da nemli mikrofiberle bastırarak al.',
          'Kapılar açık, iyice kurut. Nem kalırsa küf kokusu yapar.',
        ],
        ['doseme', 'haliFirca', 'ekstraktor', 'mf'],
        40,
      );
    if (issues.includes('koku'))
      step(
        'Koku giderme',
        [
          'Önce kaynağı bul: koltuk altı, halı altı, bagaj, kapı cepleri.',
          'Enzimli koku gidericiyi kumaş yüzeylere sık, kurumaya bırak.',
          'Polen (kabin) filtresini değiştir. Kalıcı kokunun sık nedenidir.',
          'Sigara kokusu tavanda ve emniyet kemerlerinde de birikir.',
        ],
        ['koku', 'kabinFiltre'],
        20,
      );
    if (surfaces.includes('uv'))
      step(
        'İç plastiklere UV koruma',
        ['Aplikatöre az ürün al, ince kat sür.', 'Kuru bezle fazlasını al.', 'Pedallara, direksiyona ve vites topuzuna sürme, kaygan yapar.'],
        ['icKoruma', 'aplikator', 'mf'],
        15,
      );
    step(
      'İç camlar ve aynalar',
      [
        'Cam temizleyiciyi bezin üstüne sık, torpidoya damlamasın.',
        'Bir tarafı yatay, diğer tarafı dikey sil. Kalan izin hangi tarafta olduğunu böylece anlarsın.',
        'Ön camın alt köşelerine bezi elinin tersine sararak ulaş.',
      ],
      ['cam', 'mfCam'],
      15,
    );
  }

  // ── 10. Son dokunuşlar ──────────────────────────────────────
  phase('son', 'Son dokunuşlar', '🏁');
  if (jant && a.tireShine && a.tireShine !== 'yok') {
    const glossy = a.tireShine === 'parlak';
    step(
      'Lastik parlatıcı',
      [
        'Lastik tamamen kuru olmalı.',
        'Ürünü lastiğe değil aplikatöre sık, yanağa ince sür.',
        'Lastiğin basan yüzeyine sürme.',
        glossy
          ? '10 dk sonra fazlasını kuru bezle al. Yoksa sürüşte boyaya sıçrar.'
          : 'Su bazlı ürün kuruyunca doğal saten görünüm verir.',
      ],
      [glossy ? 'lastikParlak' : 'lastikSaten', 'aplikator'],
      10,
    );
  }
  if (ic)
    step(
      'Paspasları yerine tak',
      ['Tamamen kuruduklarından emin ol.', 'Sürücü paspası tutucu klipslere otursun, pedal altına kaymasın.'],
      [],
      5,
    );
  step(
    'Son kontrol',
    [
      'Aracın etrafında dolaş, farklı açılardan bak.',
      dis && 'Ayna altları, kapı aralıkları, plaka çevresi ve bagaj ağzında kalan su ya da ürün izini sil.',
      ic && 'Kapı içlerine ve eşiklere son bir silme.',
      'Kullandığın bezleri yumuşatıcısız, 40°C\'de ayrı yıka.',
    ],
    [],
    10,
  );

  // Seyreltilen ürün varsa sprey şişesi hazırlık adımına eklenir
  if (productIds.has('apc')) {
    prepStep.products.push('pusket');
    prepStep.bullets.splice(1, 0, 'APC gibi seyreltilen ürünleri sprey şişelerine hazırla, üstüne oranı yaz.');
    productIds.add('pusket');
  }

  // Malzeme listesi (tekil, kategori sırasında)
  const products = [...productIds].map((id) => ({ id, ...PRODUCTS[id] }));
  const totalMin = phases.reduce((s, p) => s + p.steps.reduce((t, st) => t + (st.optional ? 0 : st.min), 0), 0);

  const order = { danger: 0, warn: 1, info: 2 };
  warnings.sort((x, y) => order[x.level] - order[y.level]);

  return { warnings, phases: phases.filter((p) => p.steps.length), products, totalMin };
}
