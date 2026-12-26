'use strict';

// Swiss G-Permit (Grenzgänger / Frontalier / Frontaliere) 2025-2026 regulatory engine.
// Pure deterministic calculation with zero DOM or network side effects.

const CH_CONSTANTS = Object.freeze({
  DE_QUELLE_CAP_PCT: 4.5,
  DE_NON_RETURN_LIMIT: 60,
  FR_ACCORD_NON_RETURN_LIMIT: 45,
  FR_TELEWORK_TAX_CAP_PCT: 40,
  IT_BORDER_ZONE_KM: 20,
  IT_NEW_CH_TAX_PCT: 80,
  IT_NEW_FRANCHIGIA_EUR: 10000,
  IT_TELEWORK_CAP_PCT: 25,
  EU_SOCIAL_STANDARD_PCT: 25,
  EU_SOCIAL_A1_LIMIT_PCT: 50
});

const COUNTRY_ZONES = Object.freeze({
  DE: ['gre1', 'nogre1'],
  FR: ['accord', 'ge', 'other'],
  IT: ['border_new', 'border_old', 'outside']
});

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  country: 'DE',
  zone: 'gre1',
  homeOfficePct: 20,
  nonReturnNights: 12,
  a1Framework: false,
  weeklyReturn: true
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeConfig(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const country = Object.hasOwn(COUNTRY_ZONES, input.country) ? input.country : DEFAULT_CONFIG.country;
  const allowedZones = COUNTRY_ZONES[country];
  const zone = allowedZones.includes(input.zone) ? input.zone : allowedZones[0];
  return {
    schemaVersion: 1,
    country,
    zone,
    homeOfficePct: clampInt(input.homeOfficePct, 0, 100, DEFAULT_CONFIG.homeOfficePct),
    nonReturnNights: clampInt(input.nonReturnNights, 0, 180, DEFAULT_CONFIG.nonReturnNights),
    a1Framework: typeof input.a1Framework === 'boolean' ? input.a1Framework : DEFAULT_CONFIG.a1Framework,
    weeklyReturn: typeof input.weeklyReturn === 'boolean' ? input.weeklyReturn : DEFAULT_CONFIG.weeklyReturn
  };
}

function evaluateCrossBorder(rawConfig) {
  const cfg = normalizeConfig(rawConfig);

  // 1. G-Permit Weekly Return Rule (Art. 25 VZAE / FZA)
  const permitStatus = cfg.weeklyReturn ? 'valid' : 'breach';

  // 2. Social Security Threshold (EU Reg. 883/2004: 25% standard; Framework Agreement A1: <50%)
  const socialLimitPct = cfg.a1Framework ? CH_CONSTANTS.EU_SOCIAL_A1_LIMIT_PCT : CH_CONSTANTS.EU_SOCIAL_STANDARD_PCT;
  const socialInSwitzerland = cfg.homeOfficePct < socialLimitPct;
  let socialStatus = 'ch';
  if (!socialInSwitzerland) {
    socialStatus = 'shift';
  } else if (cfg.homeOfficePct >= socialLimitPct - 5) {
    socialStatus = 'near';
  }

  // 3. Country-specific Bilateral Tax & Commuter Rules
  let taxStatus = 'ok';
  let taxRuleCode = '';
  let taxCapPct = null;
  let nonReturnLimit = null;
  let nonReturnRemaining = null;

  if (cfg.country === 'DE') {
    nonReturnLimit = CH_CONSTANTS.DE_NON_RETURN_LIMIT;
    nonReturnRemaining = nonReturnLimit - cfg.nonReturnNights;
    if (cfg.nonReturnNights > nonReturnLimit) {
      taxStatus = 'breach';
      taxRuleCode = 'de_over_60';
    } else if (cfg.nonReturnNights >= 50) {
      taxStatus = 'near';
      taxRuleCode = cfg.zone === 'gre1' ? 'de_near_60' : 'de_nogre1';
    } else if (cfg.zone === 'nogre1') {
      taxStatus = 'warn_cert';
      taxRuleCode = 'de_nogre1';
    } else {
      taxStatus = 'ok';
      taxRuleCode = 'de_4_5';
    }
  } else if (cfg.country === 'FR') {
    taxCapPct = CH_CONSTANTS.FR_TELEWORK_TAX_CAP_PCT;
    if (cfg.zone === 'accord') {
      nonReturnLimit = CH_CONSTANTS.FR_ACCORD_NON_RETURN_LIMIT;
      nonReturnRemaining = nonReturnLimit - cfg.nonReturnNights;
    }
    const overTelework = cfg.homeOfficePct > taxCapPct;
    const overNights = nonReturnLimit !== null && cfg.nonReturnNights > nonReturnLimit;
    const nearTelework = cfg.homeOfficePct >= 35 && cfg.homeOfficePct <= taxCapPct;
    const nearNights = nonReturnLimit !== null && cfg.nonReturnNights >= 38 && cfg.nonReturnNights <= nonReturnLimit;

    if (overTelework && overNights) {
      taxStatus = 'breach';
      taxRuleCode = 'fr_breach_both';
    } else if (overTelework) {
      taxStatus = 'breach';
      taxRuleCode = 'fr_breach_40';
    } else if (overNights) {
      taxStatus = 'breach';
      taxRuleCode = 'fr_breach_45';
    } else if (nearTelework || nearNights) {
      taxStatus = 'near';
      taxRuleCode = 'fr_' + cfg.zone;
    } else {
      taxStatus = 'ok';
      taxRuleCode = 'fr_' + cfg.zone;
    }
  } else if (cfg.country === 'IT') {
    if (cfg.zone !== 'outside') {
      taxCapPct = CH_CONSTANTS.IT_TELEWORK_CAP_PCT;
      if (cfg.homeOfficePct > taxCapPct) {
        taxStatus = 'breach';
        taxRuleCode = 'it_breach_25';
      } else if (cfg.homeOfficePct >= 20) {
        taxStatus = 'near';
        taxRuleCode = 'it_' + cfg.zone;
      } else {
        taxStatus = 'ok';
        taxRuleCode = 'it_' + cfg.zone;
      }
    } else {
      taxStatus = 'ok';
      taxRuleCode = 'it_outside';
    }
  }

  // 4. Overall Combined Status
  let overallStatus = 'safe';
  if (permitStatus === 'breach' || taxStatus === 'breach' || socialStatus === 'shift') {
    overallStatus = 'breach';
  } else if (taxStatus === 'near' || taxStatus === 'warn_cert' || socialStatus === 'near') {
    overallStatus = 'near';
  }

  const homeOfficeDaysPerWeek = +(cfg.homeOfficePct / 20).toFixed(2);

  return {
    config: cfg,
    constants: CH_CONSTANTS,
    overallStatus,
    permitStatus,
    socialStatus,
    socialInSwitzerland,
    socialLimitPct,
    taxStatus,
    taxRuleCode,
    taxCapPct,
    nonReturnLimit,
    nonReturnRemaining,
    homeOfficeDaysPerWeek
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CH_CONSTANTS,
    COUNTRY_ZONES,
    DEFAULT_CONFIG,
    normalizeConfig,
    evaluateCrossBorder
  };
}
