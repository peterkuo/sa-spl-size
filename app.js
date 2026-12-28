'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sa-spl-size.language';
const stateKey = 'sa-spl-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  lengthCm: 45,
  widthCm: 35,
  heightCm: 25,
  actualKg: 2.5,
  service: 'express',
  zone: 'interCity',
  useCustomRate: false,
  customBaseSar: 45,
  customExtraSar: 4.5
});

let state = loadState();
let activeTab = 'inputs';
let activePreset = 'medium';
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatSar(halalas, t, prefix = '') {
  const sar = prefix + (halalas / 100).toFixed(2);
  return `\u2066${sar}\u2069 ${t.sarUnit}`;
}

function formatKg(kg, t) {
  return `\u2066${Number(kg).toFixed(2)}\u2069 ${t.kgUnit}`;
}

function formatNum(val, decimals = 2) {
  return Number(val).toFixed(decimals);
}

function detectMatchingPreset(cfg) {
  for (const [name, p] of Object.entries(BOX_PRESETS)) {
    if (cfg.lengthCm === p.lengthCm && cfg.widthCm === p.widthCm &&
        cfg.heightCm === p.heightCm && cfg.actualKg === p.actualKg) {
      return name;
    }
  }
  return '';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  el('printTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sa-spl-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

async function copyTextWithFallback(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyTextWithFallback(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

function setActiveTab(tab) {
  activeTab = tab === 'results' ? 'results' : 'inputs';
  el('tabBtnInputs').setAttribute('aria-selected', String(activeTab === 'inputs'));
  el('tabBtnResults').setAttribute('aria-selected', String(activeTab === 'results'));
  el('mobileSummaryBar').classList.toggle('is-mobile-hidden', activeTab === 'results');
  el('panelInputs').classList.toggle('is-mobile-hidden', activeTab !== 'inputs');
  el('panelResults').classList.toggle('is-mobile-hidden', activeTab !== 'results');
}

function basisLabel(res, t) {
  if (res.chargeableGrams === 0) return t.pillEmpty;
  if (res.basis === 'volumetric') return t.pillVolumetric;
  if (res.basis === 'actual') return t.pillActual;
  return t.pillEqual;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateParcel(state);
  state = res.config;
  activePreset = detectMatchingPreset(state);

  // R130 / R196: Cross-year reviewDue warning banner (remains open for calculation).
  const expired = isLawReviewExpired(new Date(), LAW_META);
  const banner = el('lawReviewBanner');
  banner.hidden = !expired;
  if (expired) {
    el('lawReviewText').textContent = t.reviewBanner.replaceAll('{date}', LAW_META.reviewDue);
  }

  // Presets, service & zone buttons
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === activePreset));
  }
  for (const btn of document.querySelectorAll('[data-service]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.service === state.service));
  }
  for (const btn of document.querySelectorAll('[data-zone]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.zone === state.zone));
  }
  el('customToggleBtn').setAttribute('aria-pressed', String(state.useCustomRate));
  el('customBaseInput').disabled = !state.useCustomRate;
  el('customExtraInput').disabled = !state.useCustomRate;

  // Sync numeric inputs without disrupting active typing
  const syncInput = (id, val) => {
    const node = el(id);
    if (document.activeElement !== node) node.value = String(val);
  };
  syncInput('lenInput', state.lengthCm);
  syncInput('widInput', state.widthCm);
  syncInput('heiInput', state.heightCm);
  syncInput('weightInput', state.actualKg);
  syncInput('customBaseInput', state.customBaseSar);
  syncInput('customExtraInput', state.customExtraSar);

  // Status & Hero
  const pillText = basisLabel(res, t);
  const isVol = res.basis === 'volumetric' && res.chargeableGrams > 0;
  const totalStr = formatSar(res.inclHalalas, t);
  const exclStr = formatSar(res.exclHalalas, t);
  const vatStr = formatSar(res.vatHalalas, t);

  el('statusPill').textContent = pillText;
  el('statusPill').classList.toggle('is-vol', isVol);
  el('heroOutput').textContent = totalStr;
  el('heroSub').textContent = t.heroSub
    .replaceAll('{excl}', exclStr)
    .replaceAll('{vat}', vatStr)
    .replaceAll('{billed}', String(res.billedKg));

  el('mobileBasisPill').textContent = pillText;
  el('mobileBasisPill').classList.toggle('is-vol', isVol);
  el('mobileHeroOut').textContent = totalStr;
  el('mobileHeroSub').textContent = t.mobileWeightSub
    .replaceAll('{billed}', String(res.billedKg))
    .replaceAll('{basis}', formatKg(res.chargeableKg, t));

  // 4-cell breakdown
  el('bdExclVal').textContent = exclStr;
  el('bdVatVal').textContent = vatStr;
  el('bdBilledVal').textContent = `\u2066${res.billedKg}\u2069 ${t.kgUnit}`;
  el('bdVolCostVal').textContent = formatSar(res.volExtraInclHalalas, t, '+');

  // Comparison bars
  const maxKg = Math.max(res.actualKg, res.volumetricKg, 0.1);
  const actualPct = Math.min(100, Math.round((res.actualKg / maxKg) * 100));
  const volPct = Math.min(100, Math.round((res.volumetricKg / maxKg) * 100));
  el('actualWeightVal').textContent = formatKg(res.actualKg, t);
  el('volWeightVal').textContent = formatKg(res.volumetricKg, t);
  el('actualBar').style.width = `${actualPct}%`;
  el('volBar').style.width = `${volPct}%`;

  el('formulaLine').textContent = t.formulaLine
    .replaceAll('{l}', String(state.lengthCm))
    .replaceAll('{w}', String(state.widthCm))
    .replaceAll('{h}', String(state.heightCm))
    .replaceAll('{vol}', formatNum(res.volumetricKg, 2))
    .replaceAll('{cm3}', res.volumeCm3.toLocaleString('en-US'));

  const advice = el('volAdvice');
  if (isVol && res.volDeltaKg > 0) {
    advice.textContent = t.volAdviceWarn
      .replaceAll('{delta}', formatNum(res.volDeltaKg, 2))
      .replaceAll('{extra}', (res.volExtraInclHalalas / 100).toFixed(2));
    advice.classList.add('is-warn');
  } else {
    advice.textContent = t.volAdviceOk;
    advice.classList.remove('is-warn');
  }

  // SPL Limits
  const chipDim = el('chipDimSum');
  const chipSide = el('chipMaxSide');
  const chipWeight = el('chipWeight');
  chipDim.textContent = t.limitDimSum.replaceAll('{sum}', String(res.dimSumCm));
  chipSide.textContent = t.limitMaxSide.replaceAll('{side}', String(res.maxSideCm));
  chipWeight.textContent = t.limitWeight
    .replaceAll('{kg}', formatNum(res.chargeableKg, 2))
    .replaceAll('{max}', String(res.maxWeightKg));
  chipDim.classList.toggle('is-over', res.exceedsDimSum);
  chipSide.classList.toggle('is-over', res.exceedsSide);
  chipWeight.classList.toggle('is-over', res.exceedsWeight);

  const badge = el('limitsBadge');
  badge.textContent = res.hasLimitWarning ? '!' : 'OK';
  badge.classList.toggle('is-over', res.hasLimitWarning);
  el('limitsNote').textContent = res.hasLimitWarning ? t.limitOver : t.limitOk;

  const svcText = state.service === 'economy' ? t.svcEconomy : t.svcExpress;
  const zoneText = state.zone === 'sameCity' ? t.zoneSame : t.zoneInter;
  el('rateNote').textContent = t.rateNote
    .replaceAll('{service}', svcText)
    .replaceAll('{zone}', zoneText)
    .replaceAll('{base}', (res.tierRates.baseExclHalalas / 100).toFixed(2))
    .replaceAll('{extra}', (res.tierRates.extraPerKgHalalas / 100).toFixed(2));
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Wire mobile tabs
for (const btn of document.querySelectorAll('[data-tab]')) {
  btn.onclick = () => setActiveTab(btn.dataset.tab);
}

// Wire presets
for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const p = BOX_PRESETS[btn.dataset.preset];
    if (p) patchState({ ...p });
  };
}

// Wire numeric inputs
const wireNumeric = (id, key) => {
  const input = el(id);
  input.oninput = () => {
    const raw = input.value.trim();
    if (raw === '') { patchState({ [key]: 0 }); return; }
    const val = Number(raw);
    if (Number.isFinite(val) && val >= 0) patchState({ [key]: val });
  };
  input.onblur = () => { input.value = String(state[key]); };
};
wireNumeric('lenInput', 'lengthCm');
wireNumeric('widInput', 'widthCm');
wireNumeric('heiInput', 'heightCm');
wireNumeric('weightInput', 'actualKg');
wireNumeric('customBaseInput', 'customBaseSar');
wireNumeric('customExtraInput', 'customExtraSar');

// Wire service & zone
for (const btn of document.querySelectorAll('[data-service]')) {
  btn.onclick = () => patchState({ service: btn.dataset.service });
}
for (const btn of document.querySelectorAll('[data-zone]')) {
  btn.onclick = () => patchState({ zone: btn.dataset.zone });
}

el('customToggleBtn').onclick = () => patchState({ useCustomRate: !state.useCustomRate });

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculateParcel(state);
  const svcText = state.service === 'economy' ? t.svcEconomy : t.svcExpress;
  const zoneText = state.zone === 'sameCity' ? t.zoneSame : t.zoneInter;
  const text = t.summaryTemplate
    .replaceAll('{service}', svcText)
    .replaceAll('{zone}', zoneText)
    .replaceAll('{l}', String(state.lengthCm))
    .replaceAll('{w}', String(state.widthCm))
    .replaceAll('{h}', String(state.heightCm))
    .replaceAll('{actual}', formatNum(res.actualKg, 2))
    .replaceAll('{vol}', formatNum(res.volumetricKg, 2))
    .replaceAll('{billed}', String(res.billedKg))
    .replaceAll('{basis}', basisLabel(res, t))
    .replaceAll('{excl}', (res.exclHalalas / 100).toFixed(2))
    .replaceAll('{vat}', (res.vatHalalas / 100).toFixed(2))
    .replaceAll('{incl}', (res.inclHalalas / 100).toFixed(2));
  const ok = await copyTextWithFallback(text);
  showToast(ok ? t.copied : t.copyFallback);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

setActiveTab('inputs');
translate();
