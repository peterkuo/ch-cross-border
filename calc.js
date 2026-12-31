/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.chCrossBorderCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ch-cross-border: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ch-cross-border-2024-2026",
    region: "CH",
    taxYear: 2026,
    effectiveFrom: "2024-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Eidgenössische Steuerverwaltung (ESTV) & Kantonales Steueramt Zürich",
    officialUrl: "https://www.estv.admin.ch/estv/de/home/internationales-steuerrecht/international-laender.html",
    currency: "CHF",
    timeZone: "Europe/Zurich"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ch-cross-border-state-v2',
    mirrorV2: 'ch-cross-border-mirror-v2',
    optIn: 'ch-cross-border-optin-v2',
    optInGen: 'ch-cross-border-optingen-v2',
    lang: 'ch-cross-border-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "residenceCountry": "DE",
  "grossAnnualSalaryChf": "100000.00",
  "nonReturnDays": "20",
  "teleworkPct": "0",
  "a1Framework": "false"
});

  const PRESETS = Object.freeze({
  "deStandard": {
    "residenceCountry": "DE",
    "grossAnnualSalaryChf": "100000.00",
    "nonReturnDays": "20",
    "teleworkPct": "0",
    "a1Framework": "false"
  },
  "deOver60": {
    "residenceCountry": "DE",
    "grossAnnualSalaryChf": "100000.00",
    "nonReturnDays": "61",
    "teleworkPct": "20",
    "a1Framework": "false"
  },
  "frBorderTelework": {
    "residenceCountry": "FR_BORDER",
    "grossAnnualSalaryChf": "100000.00",
    "nonReturnDays": "30",
    "teleworkPct": "30",
    "a1Framework": "false"
  },
  "itBorderExact": {
    "residenceCountry": "IT_BORDER",
    "grossAnnualSalaryChf": "90000.00",
    "nonReturnDays": "45",
    "teleworkPct": "25",
    "a1Framework": "false"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeChCrossBorder: evaluate,
    evaluateRuntimeWithDrafts
  });
});
