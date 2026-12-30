'use strict';

// Single-source-of-truth adapter delegating all Netherlands 2026 Dynamic Hourly Electricity Contract
// (EPEX Spot NL + Inkoopvergoeding + 2026 Belastingdienst Energiebelasting 9.161 ct/kWh excl. BTW
//  + 21% BTW + Vaste leveringskosten + ACM 2026 Netbeheerkosten - €628.96 Vermindering Energiebelasting)
// vs Fixed-Rate Contract calculations to calculator-kit + descriptor.
const NlEnergieCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const NL_PARAMS = DESCRIPTOR.params.nl2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'NL',
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return day >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const LOAD_PROFILES = Object.freeze(['standard', 'ev', 'smartHpEv']);
const MAX_ANNUAL_KWH = Number(NL_PARAMS.maxAnnualKwh);
const MAX_EPEX_SPOT_CCT = Number(NL_PARAMS.maxEpexSpotCct);
const MAX_INKOOP_NET_CCT = Number(NL_PARAMS.maxInkoopNetCct);
const MAX_BASE_MONTHLY_CENTS = Number(NL_PARAMS.maxBaseMonthlyCents);
const MAX_FIXED_UNIT_CCT = Number(NL_PARAMS.maxFixedUnitCct);
const MAX_NETBEHEER_ANNUAL_CENTS = Number(NL_PARAMS.maxNetbeheerAnnualCents);
const ENERGIEBELASTING_NET_MCT = Number(NL_PARAMS.energiebelastingNetMct);
const VERMINDERING_NET_CENTS = Number(NL_PARAMS.verminderingNetCents);
const VERMINDERING_GROSS_CENTS = Number(NL_PARAMS.verminderingGrossCents);

const DEFAULT_STATE = Object.freeze({
  annualKwh: 2800,
  loadProfile: 'standard',
  epexSpotCct: 850,
  inkoopNetCct: 150,
  dynBaseMonthlyCents: 699,
  fixedUnitGrossCct: 2750,
  fixedBaseMonthlyCents: 899,
  netbeheerAnnualCents: 47804
});

const PRESET_SCENARIOS = Object.freeze({
  apt1600: Object.freeze({
    annualKwh: 1600,
    loadProfile: 'standard',
    epexSpotCct: 1050,
    inkoopNetCct: 150,
    dynBaseMonthlyCents: 899,
    fixedUnitGrossCct: 2450,
    fixedBaseMonthlyCents: 599,
    netbeheerAnnualCents: 47804
  }),
  home2800: Object.freeze({
    annualKwh: 2800,
    loadProfile: 'standard',
    epexSpotCct: 850,
    inkoopNetCct: 150,
    dynBaseMonthlyCents: 699,
    fixedUnitGrossCct: 2750,
    fixedBaseMonthlyCents: 899,
    netbeheerAnnualCents: 47804
  }),
  ev6000: Object.freeze({
    annualKwh: 6000,
    loadProfile: 'ev',
    epexSpotCct: 850,
    inkoopNetCct: 150,
    dynBaseMonthlyCents: 699,
    fixedUnitGrossCct: 2700,
    fixedBaseMonthlyCents: 899,
    netbeheerAnnualCents: 47804
  }),
  hpEv9000: Object.freeze({
    annualKwh: 9000,
    loadProfile: 'smartHpEv',
    epexSpotCct: 850,
    inkoopNetCct: 150,
    dynBaseMonthlyCents: 699,
    fixedUnitGrossCct: 2700,
    fixedBaseMonthlyCents: 899,
    netbeheerAnnualCents: 47804
  })
});

function fmtEuro(n, lang = 'nl') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const absEur = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'nl' ? `${neg}€\u00A0${formatted}` : `${neg}€${formatted}`;
}

function fmtSignedEuro(n, lang = 'nl') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const absEur = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'nl' ? `${sign}€\u00A0${formatted}` : `${sign}€${formatted}`;
}

function fmtEuroCents(cents, lang = 'nl') {
  return fmtEuro(Number(cents) / 100, lang);
}

function fmtSignedEuroCents(cents, lang = 'nl') {
  return fmtSignedEuro(Number(cents) / 100, lang);
}

function fmtCtFromCct(cct, lang = 'nl') {
  const n = Math.round(Number(cct) || 0);
  const neg = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const sep = lang === 'nl' ? ',' : '.';
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg}${whole}${sep}${frac}\u00A0ct/kWh`;
}

function fmtInt(n, lang = 'nl') {
  return new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', {
    maximumFractionDigits: 0
  }).format(Math.round(Number(n) || 0));
}

function formatCentsForInput(cents, lang = 'nl') {
  const sep = lang === 'nl' ? ',' : '.';
  return CK.formatMinorToDecimalString(BigInt(Math.round(Number(cents) || 0)), 2, sep);
}

function parseStrictKwhInt(raw, { min = 0, max = MAX_ANNUAL_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictDecimal2(raw, { min = 0, max = MAX_NETBEHEER_ANNUAL_CENTS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const decimal = trimmed.includes('.') ? '.' : ',';
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    annualKwh: clampInt(obj.annualKwh, 0, MAX_ANNUAL_KWH, DEFAULT_STATE.annualKwh),
    loadProfile: LOAD_PROFILES.includes(obj.loadProfile) ? obj.loadProfile : DEFAULT_STATE.loadProfile,
    epexSpotCct: clampInt(obj.epexSpotCct, 0, MAX_EPEX_SPOT_CCT, DEFAULT_STATE.epexSpotCct),
    inkoopNetCct: clampInt(obj.inkoopNetCct, 0, MAX_INKOOP_NET_CCT, DEFAULT_STATE.inkoopNetCct),
    dynBaseMonthlyCents: clampInt(obj.dynBaseMonthlyCents, 0, MAX_BASE_MONTHLY_CENTS, DEFAULT_STATE.dynBaseMonthlyCents),
    fixedUnitGrossCct: clampInt(obj.fixedUnitGrossCct, 0, MAX_FIXED_UNIT_CCT, DEFAULT_STATE.fixedUnitGrossCct),
    fixedBaseMonthlyCents: clampInt(obj.fixedBaseMonthlyCents, 0, MAX_BASE_MONTHLY_CENTS, DEFAULT_STATE.fixedBaseMonthlyCents),
    netbeheerAnnualCents: clampInt(obj.netbeheerAnnualCents, 0, MAX_NETBEHEER_ANNUAL_CENTS, DEFAULT_STATE.netbeheerAnnualCents)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.annualKwh === p.annualKwh &&
      st.loadProfile === p.loadProfile &&
      st.epexSpotCct === p.epexSpotCct &&
      st.inkoopNetCct === p.inkoopNetCct &&
      st.dynBaseMonthlyCents === p.dynBaseMonthlyCents &&
      st.fixedUnitGrossCct === p.fixedUnitGrossCct &&
      st.fixedBaseMonthlyCents === p.fixedBaseMonthlyCents &&
      st.netbeheerAnnualCents === p.netbeheerAnnualCents
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    kwh: String(s.annualKwh),
    lp: s.loadProfile,
    ep: String(s.epexSpotCct),
    ik: String(s.inkoopNetCct),
    db: String(s.dynBaseMonthlyCents),
    fu: String(s.fixedUnitGrossCct),
    fb: String(s.fixedBaseMonthlyCents),
    nb: String(s.netbeheerAnnualCents)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('kwh') && !p.has('ep') && !p.has('fu')) return null;

    const lp = p.get('lp') ?? DEFAULT_STATE.loadProfile;
    if (!LOAD_PROFILES.includes(lp)) return null;

    const parseBoundedInt = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const kwh = parseBoundedInt('kwh', 0, MAX_ANNUAL_KWH, DEFAULT_STATE.annualKwh);
    const ep = parseBoundedInt('ep', 0, MAX_EPEX_SPOT_CCT, DEFAULT_STATE.epexSpotCct);
    const ik = parseBoundedInt('ik', 0, MAX_INKOOP_NET_CCT, DEFAULT_STATE.inkoopNetCct);
    const db = parseBoundedInt('db', 0, MAX_BASE_MONTHLY_CENTS, DEFAULT_STATE.dynBaseMonthlyCents);
    const fu = parseBoundedInt('fu', 0, MAX_FIXED_UNIT_CCT, DEFAULT_STATE.fixedUnitGrossCct);
    const fb = parseBoundedInt('fb', 0, MAX_BASE_MONTHLY_CENTS, DEFAULT_STATE.fixedBaseMonthlyCents);
    const nb = parseBoundedInt('nb', 0, MAX_NETBEHEER_ANNUAL_CENTS, DEFAULT_STATE.netbeheerAnnualCents);

    if ([kwh, ep, ik, db, fu, fb, nb].some(x => x === null)) return null;

    return normalizeStateRuntime({
      annualKwh: kwh,
      loadProfile: lp,
      epexSpotCct: ep,
      inkoopNetCct: ik,
      dynBaseMonthlyCents: db,
      fixedUnitGrossCct: fu,
      fixedBaseMonthlyCents: fb,
      netbeheerAnnualCents: nb
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'annualKwh', descKey: 'annualKwh', domId: 'annualKwhInput', kind: 'int', min: 0, max: MAX_ANNUAL_KWH },
  { stateKey: 'epexSpotCct', descKey: 'epexSpotCt', domId: 'epexSpotInput', kind: 'ct2', min: 0, max: MAX_EPEX_SPOT_CCT },
  { stateKey: 'inkoopNetCct', descKey: 'inkoopNetCt', domId: 'inkoopNetInput', kind: 'ct2', min: 0, max: MAX_INKOOP_NET_CCT },
  { stateKey: 'dynBaseMonthlyCents', descKey: 'dynBaseMonthlyEur', domId: 'dynBaseInput', kind: 'eur2', min: 0, max: MAX_BASE_MONTHLY_CENTS },
  { stateKey: 'fixedUnitGrossCct', descKey: 'fixedUnitGrossCt', domId: 'fixedUnitInput', kind: 'ct2', min: 0, max: MAX_FIXED_UNIT_CCT },
  { stateKey: 'fixedBaseMonthlyCents', descKey: 'fixedBaseMonthlyEur', domId: 'fixedBaseInput', kind: 'eur2', min: 0, max: MAX_BASE_MONTHLY_CENTS },
  { stateKey: 'netbeheerAnnualCents', descKey: 'netbeheerAnnualEur', domId: 'netbeheerInput', kind: 'eur2', min: 0, max: MAX_NETBEHEER_ANNUAL_CENTS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    spotFactorPct: intOut('spotFactorPct'),
    shiftDiscountPct: intOut('shiftDiscountPct'),
    effectiveSpotNetMct: intOut('effectiveSpotNetMct'),
    dynUnitNetMct: intOut('dynUnitNetMct'),
    dynUnitGrossCct: intOut('dynUnitGrossCct'),
    dynSpotAnnualGrossCents: intOut('dynSpotAnnualGrossCents'),
    dynInkoopAnnualGrossCents: intOut('dynInkoopAnnualGrossCents'),
    energyTaxAnnualGrossCents: intOut('energyTaxAnnualGrossCents'),
    netEnergyTaxGrossCents: intOut('netEnergyTaxGrossCents'),
    dynEnergyAnnualCents: intOut('dynEnergyAnnualCents'),
    dynBaseAnnualCents: intOut('dynBaseAnnualCents'),
    dynTotalAnnualCents: intOut('dynTotalAnnualCents'),
    dynTotalMonthlyCents: intOut('dynTotalMonthlyCents'),
    shiftSavingsAnnualCents: intOut('shiftSavingsAnnualCents'),
    fixedEnergyAnnualCents: intOut('fixedEnergyAnnualCents'),
    fixedBaseAnnualCents: intOut('fixedBaseAnnualCents'),
    fixedTotalAnnualCents: intOut('fixedTotalAnnualCents'),
    fixedTotalMonthlyCents: intOut('fixedTotalMonthlyCents'),
    annualSavingsCents: intOut('annualSavingsCents'),
    monthlySavingsCents: intOut('monthlySavingsCents'),
    winnerCode: intOut('winnerCode'),
    breakEvenPossible: Boolean(out.breakEvenPossible),
    breakEvenEpexNetCct: intOut('breakEvenEpexNetCct'),
    breakEvenEpexGrossCct: intOut('breakEvenEpexGrossCct')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const loadProfile = LOAD_PROFILES.includes(state.loadProfile) ? state.loadProfile : DEFAULT_STATE.loadProfile;
  const cleanRuntime = { ...normalizeStateRuntime(state), loadProfile };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'int'
        ? parseStrictKwhInt(rawDraft, { min: fSpec.min, max: fSpec.max })
        : parseStrictDecimal2(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    annualKwh: String(cleanRuntime.annualKwh),
    loadProfile: cleanRuntime.loadProfile,
    epexSpotCt: CK.formatMinorToDecimalString(BigInt(cleanRuntime.epexSpotCct), 2, ','),
    inkoopNetCt: CK.formatMinorToDecimalString(BigInt(cleanRuntime.inkoopNetCct), 2, ','),
    dynBaseMonthlyEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.dynBaseMonthlyCents), 2, ','),
    fixedUnitGrossCt: CK.formatMinorToDecimalString(BigInt(cleanRuntime.fixedUnitGrossCct), 2, ','),
    fixedBaseMonthlyEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.fixedBaseMonthlyCents), 2, ','),
    netbeheerAnnualEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.netbeheerAnnualCents), 2, ',')
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeDynamicTariff(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const loadProfile = src.loadProfile !== undefined ? src.loadProfile : DEFAULT_STATE.loadProfile;
  if (!LOAD_PROFILES.includes(loadProfile)) {
    return { ok: false, status: 'invalid', errorField: 'loadProfile', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, loadProfile };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const hasDesc = Object.hasOwn(src, fSpec.descKey) && fSpec.descKey !== fSpec.stateKey;
    const rawVal = hasDesc ? src[fSpec.descKey] : src[fSpec.stateKey];
    if (rawVal === undefined) continue;

    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'int'
        ? parseStrictKwhInt(rawVal, { min: fSpec.min, max: fSpec.max })
        : parseStrictDecimal2(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.descKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  LOAD_PROFILES,
  MAX_ANNUAL_KWH,
  MAX_EPEX_SPOT_CCT,
  MAX_INKOOP_NET_CCT,
  MAX_BASE_MONTHLY_CENTS,
  MAX_FIXED_UNIT_CCT,
  MAX_NETBEHEER_ANNUAL_CENTS,
  ENERGIEBELASTING_NET_MCT,
  VERMINDERING_NET_CENTS,
  VERMINDERING_GROSS_CENTS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  fmtEuro,
  fmtSignedEuro,
  fmtEuroCents,
  fmtSignedEuroCents,
  fmtCtFromCct,
  fmtInt,
  formatCentsForInput,
  parseStrictKwhInt,
  parseStrictDecimal2,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeDynamicTariff
});
})();

if (typeof module !== 'undefined') {
  module.exports = NlEnergieCalc;
}
