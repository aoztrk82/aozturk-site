// Kural motorunu farklı senaryolarla çalıştırıp temel tutarlılık kontrolleri yapar.
// Kullanım: npm run check   (ayrıntı için: npm run check -- --verbose)
import { buildPlan } from '../src/lib/detailing/engine.js';
import { QUESTIONS } from '../src/lib/detailing/questions.js';

const verbose = process.argv.includes('--verbose');

const scenarios = [
  {
    name: 'PPF + pasta-cila',
    a: { areas: ['dis'], water: 'basincli', ppf: 'kismi', coating: 'yok', dirt: 'normal', polish: 'evet', deconDone: 'hayir', protect: 'kalici', contaminants: ['katran'] },
    expectWarn: ['PPF üzerine pasta'],
    expectStep: ['Pasta', 'Demir tozu sökücü', 'Kil uygulaması', 'Katranı temizle'],
  },
  {
    name: 'Tam PPF + pasta-cila isteği',
    a: { areas: ['dis'], water: 'basincli', ppf: 'tam', coating: 'yok', dirt: 'normal', polish: 'evet', deconDone: 'hayir', protect: 'sprey' },
    expectWarn: ['tamamen PPF'],
    expectStep: ['Demir tozu sökücü', 'Kil uygulaması', 'PPF koruma spreyi'],
    forbidStep: ['Pasta', 'Cila', 'Boyayı incele ve maskele'],
  },
  {
    name: 'Yeni seramik kaplama',
    a: { areas: ['dis'], water: 'hortum', ppf: 'yok', coating: 'seramik', coatingFresh: 'evet', dirt: 'hafif', polish: 'hayir', feel: 'puruzlu', protect: 'sprey' },
    expectWarn: ['kürlenir'],
    forbidStep: ['Demir tozu sökücü', 'Kil uygulaması', 'Seramik kaplamayı tazele', 'Sprey koruma uygula'],
  },
  {
    name: 'Susuz + çok kirli',
    a: { areas: ['dis', 'jant', 'motor'], water: 'susuz', ppf: 'yok', coating: 'yok', dirt: 'cok', polish: 'hayir', feel: 'bilmiyorum', protect: 'sprey', wheelType: 'boyali', brakeDust: 'yogun', tireShine: 'saten', motorMode: 'islak' },
    expectWarn: ['susuz yıkama boyayı çizer', 'Yoğun balata', 'kuru yöntemle'],
    expectStep: ['Susuz yıkama', 'Kil uygulaması (gerekirse)', 'Toz ve yaprakları al'],
    forbidStep: ['Kurula', 'Elektrik aksamını koru', 'İki kova yöntemiyle yıka'],
  },
  {
    name: 'Elmas kesim jant + yoğun balata',
    a: { areas: ['jant'], water: 'basincli', wheelType: 'elmas', brakeDust: 'yogun', tireIssues: ['kahve', 'camurluk'], tireShine: 'parlak' },
    expectWarn: ['asitli'],
    expectStep: ['Jantları temizle', 'Demir tozu sökücü uygula', 'Çamurluk içlerini temizle', 'Lastik parlatıcı'],
  },
  {
    name: 'Deri + alcantara + tüy',
    a: { areas: ['ic'], seats: ['deri', 'alcantara'], steering: 'alcantara', mats: ['kaucuk', 'hali'], carpet: 'lekeli', interiorIssues: ['tuy', 'koku', 'leke', 'tavan', 'kum'], surfaces: ['ekran', 'piyano', 'uv'] },
    expectStep: ['Deri koltukları temizle', 'Alcantara / süet koltuklar', 'Evcil hayvan tüylerini topla', 'Koku giderme', 'Taban halısı ve bagaj'],
    forbidStep: ['Kumaş koltuklar', 'Kurula'],
  },
  {
    name: 'Sadece iç (kumaş, plastik direksiyon)',
    a: { areas: ['ic'], seats: ['kumas'], steering: 'plastik', mats: ['hali'], carpet: 'hafif', interiorIssues: [], surfaces: [] },
    expectStep: ['Kumaş koltuklar', 'İç camlar ve aynalar'],
    forbidStep: ['Lastik parlatıcı', 'Dış camlar'],
  },
  {
    name: 'Seramik (eski) + koruma',
    a: { areas: ['dis'], water: 'basincli', ppf: 'tam', coating: 'seramik', coatingFresh: 'hayir', dirt: 'normal', polish: 'hayir', feel: 'puruzsuz', protect: 'kalici', exteriorExtras: ['yagmur', 'yagfilm', 'trim', 'far'] },
    expectStep: ['Seramik kaplamayı tazele', 'Yağmur kaydırıcı', 'Farları parlat'],
    forbidStep: ['Demir tozu sökücü', 'Wax / sealant uygula'],
  },
  {
    name: 'Tam paket, pasta-cila + wax',
    a: { areas: ['ic', 'dis', 'jant', 'motor'], water: 'basincli', ppf: 'yok', coating: 'wax', dirt: 'cok', polish: 'evet', deconDone: 'evet', protect: 'hayir', contaminants: ['bocek', 'recine', 'kirec'], seats: ['suni'], steering: 'deri', mats: ['kaucuk'], carpet: 'hafif', wheelType: 'celik', brakeDust: 'hafif', tireShine: 'yok', motorMode: 'islak' },
    expectWarn: ['korumasız', 'wax/sealant katmanını siler'],
    expectStep: ['Pasta', 'Cila', 'Elektrik aksamını koru', 'Suni deri koltuklar'],
    forbidStep: ['Demir tozu sökücü', 'Lastik parlatıcı'],
  },
];

// Soru şemasında tanımsız değer kullanılıyor mu?
const validValues = Object.fromEntries(QUESTIONS.map((q) => [q.id, new Set(q.options.map((o) => o.value))]));

let failures = 0;
const fail = (s, msg) => {
  failures += 1;
  console.error(`  ✗ [${s}] ${msg}`);
};

for (const sc of scenarios) {
  for (const [k, v] of Object.entries(sc.a)) {
    const vals = Array.isArray(v) ? v : [v];
    for (const x of vals) if (!validValues[k]?.has(x)) fail(sc.name, `Geçersiz cevap: ${k}=${x}`);
  }
  let plan;
  try {
    plan = buildPlan(sc.a);
  } catch (e) {
    fail(sc.name, e.message);
    continue;
  }
  const titles = plan.phases.flatMap((p) => p.steps.map((s) => s.title));
  const ids = plan.phases.flatMap((p) => p.steps.map((s) => s.id));
  const warnText = plan.warnings.map((w) => w.text).join('\n');

  if (new Set(ids).size !== ids.length) fail(sc.name, `Tekrarlanan adım id: ${ids.filter((x, i) => ids.indexOf(x) !== i)}`);
  for (const p of plan.phases) if (!p.steps.length) fail(sc.name, `Boş faz: ${p.title}`);
  for (const p of plan.phases)
    for (const s of p.steps) if (!s.bullets.length) fail(sc.name, `Açıklamasız adım: ${s.title}`);
  for (const w of sc.expectWarn || []) if (!warnText.includes(w)) fail(sc.name, `Beklenen uyarı yok: "${w}"`);
  for (const t of sc.expectStep || []) if (!titles.includes(t)) fail(sc.name, `Beklenen adım yok: "${t}"`);
  for (const t of sc.forbidStep || []) if (titles.includes(t)) fail(sc.name, `Olmaması gereken adım var: "${t}"`);

  console.log(`✓ ${sc.name}: ${titles.length} adım, ${plan.products.length} malzeme, ~${plan.totalMin} dk, ${plan.warnings.length} uyarı`);
  if (verbose) {
    for (const p of plan.phases) console.log(`    ${p.icon} ${p.title}: ${p.steps.map((s) => s.title).join(' → ')}`);
    for (const w of plan.warnings) console.log(`    [${w.level}] ${w.text}`);
  }
}

if (failures) {
  console.error(`\n${failures} hata`);
  process.exit(1);
}
console.log('\nTüm senaryolar geçti.');
