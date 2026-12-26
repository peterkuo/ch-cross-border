'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-cross-border.language';
const stateKey = 'ch-cross-border.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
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
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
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

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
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
    const params = new URLSearchParams({ app: 'ch-cross-border', v: ver, lang: code });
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

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderRadar(res, t) {
  const svg = el('radarSvg');
  if (!svg) return;
  const W = 640;
  const left = 132;
  const right = 26;
  const barW = W - left - right;
  const nodes = [];

  // Track 1: Home-office percentage (0%..70% scale)
  const y1 = 38;
  const hoMax = 70;
  const xHo = pct => left + (Math.min(hoMax, Math.max(0, pct)) / hoMax) * barW;

  nodes.push(svgEl('text', { x: 14, y: y1 + 14, fill: '#252f28', 'font-size': 12.5, 'font-weight': 600 }, t.chartHomeOffice));
  // Safe / Warn / Danger background segments
  const socLimit = res.socialLimitPct;
  const effectiveCap = res.taxCapPct ? Math.min(socLimit, res.taxCapPct) : socLimit;
  nodes.push(svgEl('rect', { x: left, y: y1, width: barW, height: 18, rx: 9, fill: '#faeae8' }));
  nodes.push(svgEl('rect', { x: left, y: y1, width: xHo(effectiveCap) - left, height: 18, rx: 9, fill: '#e6eee9' }));

  // Key regulatory ticks: 25%, 40%, 50%
  const hoTicks = [
    { pct: 25, label: '25% EU/IT', active: !res.config.a1Framework || res.config.country === 'IT' },
    { pct: 40, label: '40% FR', active: res.config.country === 'FR' },
    { pct: 50, label: '50% A1', active: res.config.a1Framework }
  ];
  for (const tk of hoTicks) {
    const tx = xHo(tk.pct);
    nodes.push(svgEl('line', {
      x1: tx, y1: y1 - 5, x2: tx, y2: y1 + 23,
      stroke: tk.active ? '#252f28' : '#9d998b',
      'stroke-width': tk.active ? 1.8 : 1,
      'stroke-dasharray': tk.active ? 'none' : '3 3'
    }));
    nodes.push(svgEl('text', {
      x: tx, y: y1 - 10, 'text-anchor': 'middle',
      fill: tk.active ? '#252f28' : '#5b665e',
      'font-size': 10.5, 'font-weight': tk.active ? 700 : 500
    }, tk.label));
  }

  // Current home-office marker
  const curHoX = xHo(res.config.homeOfficePct);
  const hoColor = (res.socialStatus === 'shift' || (res.taxCapPct !== null && res.config.homeOfficePct > res.taxCapPct))
    ? '#a63429' : (res.socialStatus === 'near' ? '#9a5b13' : '#2f5746');
  nodes.push(svgEl('circle', { cx: curHoX, cy: y1 + 9, r: 8, fill: hoColor, stroke: '#fffef9', 'stroke-width': 2.2 }));
  nodes.push(svgEl('text', {
    x: curHoX, y: y1 + 36, 'text-anchor': 'middle',
    fill: hoColor, 'font-size': 11.5, 'font-weight': 700
  }, res.config.homeOfficePct + '%'));

  // Track 2: Non-return nights (0..80 scale) or Weekly Return bar
  const y2 = 112;
  const nMax = 80;
  const xN = n => left + (Math.min(nMax, Math.max(0, n)) / nMax) * barW;
  nodes.push(svgEl('text', { x: 14, y: y2 + 14, fill: '#252f28', 'font-size': 12.5, 'font-weight': 600 }, t.chartNights));

  const nLimit = res.nonReturnLimit;
  if (nLimit !== null) {
    nodes.push(svgEl('rect', { x: left, y: y2, width: barW, height: 18, rx: 9, fill: '#faeae8' }));
    nodes.push(svgEl('rect', { x: left, y: y2, width: xN(nLimit) - left, height: 18, rx: 9, fill: '#e6eee9' }));
    const lx = xN(nLimit);
    nodes.push(svgEl('line', { x1: lx, y1: y2 - 5, x2: lx, y2: y2 + 23, stroke: '#252f28', 'stroke-width': 1.8 }));
    nodes.push(svgEl('text', {
      x: lx, y: y2 - 10, 'text-anchor': 'middle',
      fill: '#252f28', 'font-size': 10.5, 'font-weight': 700
    }, nLimit + 'd'));

    const curNX = xN(res.config.nonReturnNights);
    const nColor = res.config.nonReturnNights > nLimit ? '#a63429' : (res.nonReturnRemaining <= 10 ? '#9a5b13' : '#2f5746');
    nodes.push(svgEl('circle', { cx: curNX, cy: y2 + 9, r: 8, fill: nColor, stroke: '#fffef9', 'stroke-width': 2.2 }));
    nodes.push(svgEl('text', {
      x: curNX, y: y2 + 36, 'text-anchor': 'middle',
      fill: nColor, 'font-size': 11.5, 'font-weight': 700
    }, String(res.config.nonReturnNights)));
  } else {
    const okBg = res.permitStatus === 'valid' ? '#e6eee9' : '#faeae8';
    const okFg = res.permitStatus === 'valid' ? '#2f5746' : '#a63429';
    nodes.push(svgEl('rect', { x: left, y: y2, width: barW, height: 18, rx: 9, fill: okBg }));
    nodes.push(svgEl('text', {
      x: left + barW / 2, y: y2 + 13, 'text-anchor': 'middle',
      fill: okFg, 'font-size': 11.5, 'font-weight': 700
    }, res.permitStatus === 'valid' ? t.permitValid : t.permitBreach));
  }

  svg.replaceChildren(...nodes);
}

function getZoneLabel(country, zone, t) {
  return t['zone_' + country + '_' + zone] || zone;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateCrossBorder(state);
  state = res.config;

  // Hero status pill
  const pill = el('statusPill');
  const statusMap = { safe: t.statusSafe, near: t.statusNear, breach: t.statusBreach };
  pill.dataset.status = res.overallStatus;
  pill.textContent = statusMap[res.overallStatus];

  // KPIs
  const taxText = t['tax_' + res.taxRuleCode] || res.taxRuleCode;
  const kpiTax = el('kpiTaxValue');
  kpiTax.textContent = taxText;
  kpiTax.className = 'num ' + (res.taxStatus === 'breach' ? 'danger-text' : res.taxStatus === 'ok' ? 'accent-text' : 'warn-text');

  const socialText = res.socialStatus === 'shift'
    ? t.socialShift.replace('{country}', state.country)
    : res.socialStatus === 'near'
      ? t.socialNear.replace('{limit}', String(res.socialLimitPct))
      : (state.a1Framework ? t.socialChA1 : t.socialCh);
  const kpiSocial = el('kpiSocialValue');
  kpiSocial.textContent = socialText;
  kpiSocial.className = 'num ' + (res.socialStatus === 'shift' ? 'danger-text' : res.socialStatus === 'near' ? 'warn-text' : 'accent-text');

  const permitText = res.permitStatus === 'valid' ? t.permitValid : t.permitBreach;
  const kpiPermit = el('kpiPermitValue');
  kpiPermit.textContent = permitText;
  kpiPermit.className = 'num ' + (res.permitStatus === 'valid' ? 'accent-text' : 'danger-text');

  // Verdict text (priority order: permit -> tax -> social -> near -> safe)
  let verdict = t.verdict_safe;
  if (res.permitStatus === 'breach') {
    verdict = t.verdict_breach_permit;
  } else if (res.taxRuleCode === 'de_over_60') {
    verdict = t.verdict_breach_de60.replace('{nights}', String(state.nonReturnNights));
  } else if (res.taxRuleCode === 'fr_breach_40' || res.taxRuleCode === 'fr_breach_both') {
    verdict = t.verdict_breach_fr40.replace('{pct}', String(state.homeOfficePct));
  } else if (res.taxRuleCode === 'fr_breach_45') {
    verdict = t.verdict_breach_fr45.replace('{nights}', String(state.nonReturnNights));
  } else if (res.taxRuleCode === 'it_breach_25') {
    verdict = t.verdict_breach_it25.replace('{pct}', String(state.homeOfficePct));
  } else if (res.socialStatus === 'shift') {
    verdict = t.verdict_breach_social
      .replace('{pct}', String(state.homeOfficePct))
      .replace('{limit}', String(res.socialLimitPct))
      .replace('{country}', state.country);
  } else if (res.overallStatus === 'near') {
    verdict = t.verdict_near;
  }
  el('verdictText').textContent = verdict;

  // Country buttons
  for (const btn of document.querySelectorAll('[data-country]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.country === state.country));
  }

  // Dynamic zone buttons
  const allowedZones = COUNTRY_ZONES[state.country];
  const zoneRow = document.querySelector('.zone-row');
  if (zoneRow) zoneRow.classList.toggle('two-cols', allowedZones.length === 2);
  for (const btn of document.querySelectorAll('[data-zone-idx]')) {
    const idx = Number(btn.dataset.zoneIdx);
    const zCode = allowedZones[idx];
    if (!zCode) {
      btn.hidden = true;
      btn.dataset.zone = '';
      btn.setAttribute('aria-pressed', 'false');
    } else {
      btn.hidden = false;
      btn.dataset.zone = zCode;
      btn.textContent = getZoneLabel(state.country, zCode, t);
      btn.setAttribute('aria-pressed', String(zCode === state.zone));
    }
  }

  // Home-office inputs & pills
  const hoInput = el('homeOffice');
  if (document.activeElement !== hoInput) hoInput.value = String(state.homeOfficePct);
  el('homeOfficeRange').value = String(state.homeOfficePct);
  el('homeOfficeEquiv').textContent = t.homeOfficeEquiv.replace('{days}', res.homeOfficeDaysPerWeek.toFixed(1));
  for (const btn of document.querySelectorAll('[data-ho]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.ho) === state.homeOfficePct));
  }

  // Non-return nights inputs & hint
  const nInput = el('nonReturn');
  if (document.activeElement !== nInput) nInput.value = String(state.nonReturnNights);
  el('nonReturnRange').value = String(Math.min(90, state.nonReturnNights));
  let nHint = t.nonReturnHintGeneral;
  if (state.country === 'DE') {
    nHint = res.nonReturnRemaining >= 0
      ? t.nonReturnHintDE.replace('{rem}', String(res.nonReturnRemaining))
      : t.nonReturnHintDEOver.replace('{over}', String(-res.nonReturnRemaining));
  } else if (state.country === 'FR' && state.zone === 'accord') {
    nHint = res.nonReturnRemaining >= 0
      ? t.nonReturnHintFRAccord.replace('{rem}', String(res.nonReturnRemaining))
      : t.nonReturnHintFRAccordOver.replace('{over}', String(-res.nonReturnRemaining));
  }
  el('nonReturnHint').textContent = nHint;

  // Toggles
  for (const btn of document.querySelectorAll('[data-a1]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.a1 === 'true') === state.a1Framework));
  }
  for (const btn of document.querySelectorAll('[data-weekly]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.weekly === 'true') === state.weeklyReturn));
  }

  // Breakdown cells
  el('bdChTax').textContent = taxText;
  el('bdHomeTax').textContent = t['homeTax_' + res.taxRuleCode] || '—';
  el('bdSocial').textContent = socialText;
  el('bdPermit').textContent = permitText;

  renderRadar(res, t);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-country]')) {
  btn.onclick = () => {
    const nextCountry = btn.dataset.country;
    state = normalizeConfig({ ...state, country: nextCountry, zone: COUNTRY_ZONES[nextCountry][0] });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-zone-idx]')) {
  btn.onclick = () => {
    const z = btn.dataset.zone;
    if (!z) return;
    state = normalizeConfig({ ...state, zone: z });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ho]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, homeOfficePct: Number(btn.dataset.ho) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-a1]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, a1Framework: btn.dataset.a1 === 'true' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-weekly]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, weeklyReturn: btn.dataset.weekly === 'true' });
    saveState();
    render();
  };
}

function updateHo(next) {
  state = normalizeConfig({ ...state, homeOfficePct: next });
  saveState();
  render();
}
el('hoDown').onclick = () => updateHo(state.homeOfficePct - 5);
el('hoUp').onclick = () => updateHo(state.homeOfficePct + 5);
el('homeOffice').oninput = () => {
  const v = Number(el('homeOffice').value);
  if (Number.isFinite(v)) updateHo(v);
};
el('homeOffice').onblur = () => { el('homeOffice').value = String(state.homeOfficePct); };
el('homeOfficeRange').oninput = () => updateHo(Number(el('homeOfficeRange').value));

function updateNights(next) {
  state = normalizeConfig({ ...state, nonReturnNights: next });
  saveState();
  render();
}
el('nightsDown').onclick = () => updateNights(state.nonReturnNights - 5);
el('nightsUp').onclick = () => updateNights(state.nonReturnNights + 5);
el('nonReturn').oninput = () => {
  const v = Number(el('nonReturn').value);
  if (Number.isFinite(v)) updateNights(v);
};
el('nonReturn').onblur = () => { el('nonReturn').value = String(state.nonReturnNights); };
el('nonReturnRange').oninput = () => updateNights(Number(el('nonReturnRange').value));

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateCrossBorder(state);
  const statusMap = { safe: t.statusSafe, near: t.statusNear, breach: t.statusBreach };
  const taxText = t['tax_' + res.taxRuleCode] || res.taxRuleCode;
  const socialText = res.socialStatus === 'shift'
    ? t.socialShift.replace('{country}', state.country)
    : res.socialStatus === 'near'
      ? t.socialNear.replace('{limit}', String(res.socialLimitPct))
      : (state.a1Framework ? t.socialChA1 : t.socialCh);
  const permitText = res.permitStatus === 'valid' ? t.permitValid : t.permitBreach;
  const text = t.summaryTemplate
    .replace('{country}', state.country)
    .replace('{zone}', getZoneLabel(state.country, state.zone, t))
    .replace('{pct}', String(state.homeOfficePct))
    .replace('{days}', res.homeOfficeDaysPerWeek.toFixed(1))
    .replace('{nights}', String(state.nonReturnNights))
    .replace('{status}', statusMap[res.overallStatus])
    .replace('{tax}', taxText)
    .replace('{social}', socialText)
    .replace('{permit}', permitText);

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    }
  } catch {}
  showToast(t.copyFallback);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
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

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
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
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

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

translate();
