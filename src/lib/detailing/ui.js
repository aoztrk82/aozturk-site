// Rehberin arayüzü. car-detailing-guide/src/main.js'ten taşındı; sadece kök öğe ve olay dinleyicileri
// sayfadaki .cdg kapsayıcısına bağlandı. Stiller: src/styles/detailing.css
import { SECTIONS, QUESTIONS, isSectionActive, visibleQuestions, isAnswered, labelOf } from './questions.js';
import { buildPlan } from './engine.js';
import { CATEGORIES } from './products.js';

const STORE_KEY = 'cdg:v1'; // eski sitedeki kayıtlar kaybolmasın diye aynı anahtar
const root = document.querySelector('.cdg');
const app = document.getElementById('cdg-app');
const progressBar = document.getElementById('cdg-progress-bar');

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ── Durum ─────────────────────────────────────────────────────
const defaults = () => ({ answers: {}, screen: 0, done: {}, have: {} });
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return { ...defaults(), ...JSON.parse(raw) };
  } catch {
    /* depolama yoksa sorun değil */
  }
  return defaults();
}
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* gizli sekme vb. */
  }
}

const activeSections = () => SECTIONS.filter((s) => isSectionActive(s, state.answers));

// ── Yardımcılar ───────────────────────────────────────────────
function formatMin(min) {
  const h = Math.floor(min / 60);
  const m = Math.round((min % 60) / 5) * 5;
  if (!h) return `${m} dk`;
  return m ? `${h} sa ${m} dk` : `${h} sa`;
}

function setProgress(ratio) {
  progressBar.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
}

function focusMain() {
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// ── Sihirbaz ekranı ───────────────────────────────────────────
function renderWizard() {
  const sections = activeSections();
  if (state.screen >= sections.length) state.screen = sections.length - 1;
  const sec = sections[state.screen];
  const qs = visibleQuestions(sec.id, state.answers);
  const isFirst = state.screen === 0;
  // Alan seçilmeden toplam adım sayısı bilinmez: "1 / 1" ve "Planı oluştur" göstermeyelim
  const noAreas = !(state.answers.areas || []).length;
  const isLast = !noAreas && state.screen === sections.length - 1;

  setProgress((state.screen + 1) / (sections.length + 1));

  const stepper = sections
    .map(
      (s, i) =>
        `<li class="${i === state.screen ? 'is-current' : i < state.screen ? 'is-done' : ''}">${esc(s.title)}</li>`,
    )
    .concat(`<li>Plan</li>`)
    .join('');

  app.innerHTML = `
    ${isFirst ? `<section class="hero">
      <h1>Aracını adım adım temizle</h1>
      <p>Birkaç soruya cevap ver; aracına uygun sırayı, dikkat etmen gerekenleri ve alışveriş listesini tek sayfada çıkaralım.</p>
    </section>` : ''}
    <ol class="stepper" aria-label="İlerleme">${stepper}</ol>
    <section class="screen">
      <header class="screen-head">
        <p class="eyebrow">${noAreas ? 'Başlangıç' : `Adım ${state.screen + 1} / ${sections.length}`}</p>
        <h2>${esc(sec.title)}</h2>
        <p class="lead">${esc(sec.lead)}</p>
      </header>
      ${qs.map(renderQuestion).join('')}
    </section>
    <nav class="wizard-nav">
      ${isFirst ? '<span></span>' : '<button type="button" class="btn btn-ghost" data-action="back">← Geri</button>'}
      <button type="button" class="btn btn-primary" data-action="next">${isLast ? 'Planı oluştur' : 'Devam →'}</button>
    </nav>
  `;
}

function renderQuestion(q) {
  const v = state.answers[q.id];
  const multi = q.type === 'multi';
  const opts = q.options
    .map((o) => {
      const checked = multi ? Array.isArray(v) && v.includes(o.value) : v === o.value;
      const id = `${q.id}__${o.value}`;
      return `
        <label class="option ${checked ? 'is-checked' : ''}" for="${id}">
          <input type="${multi ? 'checkbox' : 'radio'}" id="${id}" name="${q.id}" value="${esc(o.value)}" ${checked ? 'checked' : ''} />
          ${o.icon ? `<span class="option-icon" aria-hidden="true">${o.icon}</span>` : ''}
          <span class="option-text">
            <span class="option-label">${esc(o.label)}</span>
            ${o.hint ? `<span class="option-hint">${esc(o.hint)}</span>` : ''}
          </span>
          <span class="option-check" aria-hidden="true"></span>
        </label>`;
    })
    .join('');
  const badge = multi ? (q.required ? 'En az bir tane seç' : 'Birden fazla seçebilirsin') : '';
  return `
    <fieldset class="question" id="q-${q.id}">
      <legend>${esc(q.title)}</legend>
      ${q.help || badge ? `<p class="question-help">${esc(q.help || '')}${q.help && badge ? ' · ' : ''}${badge ? `<span class="muted">${badge}</span>` : ''}</p>` : ''}
      <div class="options ${q.options.length > 3 ? 'options-grid' : ''}">${opts}</div>
    </fieldset>`;
}

function onAnswerChange(input) {
  const q = QUESTIONS.find((x) => x.id === input.name);
  if (!q) return;
  if (q.type === 'multi') {
    const cur = new Set(state.answers[q.id] || []);
    input.checked ? cur.add(input.value) : cur.delete(input.value);
    state.answers[q.id] = q.options.map((o) => o.value).filter((x) => cur.has(x));
  } else {
    state.answers[q.id] = input.value;
  }
  save();
  const focusedId = input.id;
  render();
  const again = document.getElementById(focusedId);
  if (again) again.focus({ preventScroll: true });
}

function goNext() {
  const sections = activeSections();
  const sec = sections[state.screen];
  const missing = visibleQuestions(sec.id, state.answers).filter((q) => !isAnswered(q, state.answers));
  document.querySelectorAll('.question.is-missing').forEach((el) => el.classList.remove('is-missing'));
  if (missing.length) {
    for (const q of missing) document.getElementById(`q-${q.id}`)?.classList.add('is-missing');
    const first = document.getElementById(`q-${missing[0].id}`);
    first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    first?.querySelector('input')?.focus({ preventScroll: true });
    return;
  }
  if (state.screen < sections.length - 1) {
    state.screen += 1;
  } else {
    state.screen = 'summary';
  }
  save();
  render();
  focusMain();
}

function goBack() {
  if (state.screen === 'summary') state.screen = activeSections().length - 1;
  else state.screen = Math.max(0, state.screen - 1);
  save();
  render();
  focusMain();
}

// ── Özet ekranı ───────────────────────────────────────────────
function summaryChips(a) {
  const chips = [];
  const areas = a.areas || [];
  areas.forEach((x) => chips.push(labelOf('areas', x)));
  if (areas.includes('dis')) {
    if (a.ppf && a.ppf !== 'yok') chips.push(`PPF: ${labelOf('ppf', a.ppf)}`);
    if (a.coating && a.coating !== 'yok') chips.push(labelOf('coating', a.coating));
    if (a.polish === 'evet') chips.push('Pasta-cila');
  }
  if (areas.includes('ic')) {
    (a.seats || []).forEach((s) => chips.push(`Koltuk: ${labelOf('seats', s)}`));
  }
  if (areas.includes('jant') && a.wheelType) chips.push(`Jant: ${labelOf('wheelType', a.wheelType)}`);
  if (a.water && areas.some((x) => x !== 'ic')) chips.push(labelOf('water', a.water));
  return chips;
}

function renderSummary() {
  const plan = buildPlan(state.answers);
  const allSteps = plan.phases.flatMap((p) => p.steps);
  const doneCount = allSteps.filter((s) => state.done[s.id]).length;
  const missingProducts = plan.products.filter((p) => !state.have[p.id]).length;
  setProgress(allSteps.length ? doneCount / allSteps.length : 1);

  const levelLabel = { danger: 'Dikkat', warn: 'Önemli', info: 'Bilgi' };
  const warnings = plan.warnings
    .map(
      (w) => `<li class="alert alert-${w.level}"><strong>${levelLabel[w.level]}</strong><span>${esc(w.text)}</span></li>`,
    )
    .join('');

  const productsByCat = CATEGORIES.map((c) => {
    const items = plan.products.filter((p) => p.cat === c.id);
    if (!items.length) return '';
    return `
      <div class="product-group">
        <h3>${esc(c.title)} <span class="count">${items.length}</span></h3>
        <ul class="product-list">
          ${items
            .map(
              (p) => `
            <li>
              <label class="product ${state.have[p.id] ? 'is-have' : ''}">
                <input type="checkbox" data-have="${p.id}" ${state.have[p.id] ? 'checked' : ''} />
                <span class="product-box" aria-hidden="true"></span>
                <span class="product-text">
                  <span class="product-name">${esc(p.name)}</span>
                  ${p.note ? `<span class="product-note">${esc(p.note)}</span>` : ''}
                </span>
              </label>
            </li>`,
            )
            .join('')}
        </ul>
      </div>`;
  }).join('');

  let n = 0;
  const phases = plan.phases
    .map((ph) => {
      const phMin = ph.steps.reduce((t, s) => t + (s.optional ? 0 : s.min), 0);
      return `
      <section class="phase">
        <h3 class="phase-title"><span aria-hidden="true">${ph.icon}</span> ${esc(ph.title)} <span class="phase-time">~${formatMin(phMin)}</span></h3>
        <ol class="steps">
          ${ph.steps
            .map((s) => {
              n += 1;
              const done = !!state.done[s.id];
              const names = s.products.map((id) => plan.products.find((p) => p.id === id)?.name).filter(Boolean);
              return `
              <li class="step ${done ? 'is-done' : ''}">
                <label class="step-head">
                  <input type="checkbox" data-step="${s.id}" ${done ? 'checked' : ''} />
                  <span class="step-num" aria-hidden="true">${n}</span>
                  <span class="step-title">${esc(s.title)}${s.optional ? ' <span class="tag">isteğe bağlı</span>' : ''}</span>
                  <span class="step-time">${formatMin(s.min)}</span>
                </label>
                <ul class="step-body">${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
                ${names.length ? `<p class="step-products"><span class="muted">Gerekenler:</span> ${names.map((x) => `<span class="pill">${esc(x)}</span>`).join('')}</p>` : ''}
              </li>`;
            })
            .join('')}
        </ol>
      </section>`;
    })
    .join('');

  app.innerHTML = `
    <section class="summary-head">
      <p class="eyebrow">Planın hazır</p>
      <h1>Detaylı temizlik planı</h1>
      <ul class="chips">${summaryChips(state.answers).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <dl class="stats">
        <div><dt>Tahmini süre</dt><dd>${formatMin(plan.totalMin)}</dd></div>
        <div><dt>Adım</dt><dd>${doneCount} / ${allSteps.length}</dd></div>
        <div><dt>Eksik malzeme</dt><dd>${missingProducts} / ${plan.products.length}</dd></div>
      </dl>
      <div class="actions no-print">
        <button type="button" class="btn btn-ghost" data-action="back">← Cevapları düzenle</button>
        <button type="button" class="btn btn-ghost" data-action="print">Yazdır / PDF</button>
        <button type="button" class="btn btn-ghost btn-danger" data-action="reset">↺ Sıfırla</button>
      </div>
    </section>

    <nav class="jump no-print" aria-label="Bölümler">
      ${plan.warnings.length ? '<button type="button" data-jump="sec-warn">Uyarılar</button>' : ''}
      <button type="button" data-jump="sec-products">Malzemeler</button>
      <button type="button" data-jump="sec-steps">Adımlar</button>
    </nav>

    ${plan.warnings.length ? `<section id="sec-warn" class="block"><h2>Dikkat etmen gerekenler</h2><ul class="alerts">${warnings}</ul></section>` : ''}

    <section id="sec-products" class="block">
      <div class="block-head">
        <h2>Malzeme listesi</h2>
        <p class="muted">Elinde olanları işaretle; kalanlar alışveriş listen.</p>
      </div>
      ${productsByCat}
    </section>

    <section id="sec-steps" class="block">
      <div class="block-head">
        <h2>Adım adım uygulama</h2>
        <p class="muted">Sırayla ilerle. Bitirdiğin adımı işaretle; ilerlemen bu cihazda saklanır.</p>
      </div>
      ${phases}
    </section>
  `;
}

// ── Genel ─────────────────────────────────────────────────────
function render() {
  if (state.screen === 'summary') renderSummary();
  else renderWizard();
}

app.addEventListener('change', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.dataset.step) {
    state.done[t.dataset.step] = t.checked;
    if (!t.checked) delete state.done[t.dataset.step];
    save();
    t.closest('.step')?.classList.toggle('is-done', t.checked);
    refreshSummaryStats();
    return;
  }
  if (t.dataset.have) {
    state.have[t.dataset.have] = t.checked;
    if (!t.checked) delete state.have[t.dataset.have];
    save();
    t.closest('.product')?.classList.toggle('is-have', t.checked);
    refreshSummaryStats();
    return;
  }
  onAnswerChange(t);
});

function refreshSummaryStats() {
  // Yerinde güncelle: kaydırma konumu bozulmasın
  const plan = buildPlan(state.answers);
  const all = plan.phases.flatMap((p) => p.steps);
  const done = all.filter((s) => state.done[s.id]).length;
  const missing = plan.products.filter((p) => !state.have[p.id]).length;
  const dds = app.querySelectorAll('.stats dd');
  if (dds[1]) dds[1].textContent = `${done} / ${all.length}`;
  if (dds[2]) dds[2].textContent = `${missing} / ${plan.products.length}`;
  setProgress(all.length ? done / all.length : 1);
}

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action], [data-jump]');
  if (!el) return;
  if (el.dataset.jump) {
    document.getElementById(el.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  switch (el.dataset.action) {
    case 'next':
      goNext();
      break;
    case 'back':
      goBack();
      break;
    case 'home':
      state.screen = 0;
      save();
      render();
      focusMain();
      break;
    case 'print':
      window.print();
      break;
    case 'reset':
      if (confirm('Tüm cevaplar ve işaretlemeler silinsin mi?')) {
        state = defaults();
        save();
        render();
        focusMain();
      }
      break;
  }
});

render();
