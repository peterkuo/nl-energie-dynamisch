'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const energieCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof NlEnergieCalc !== 'undefined' ? NlEnergieCalc : null);

if (!energieCalcMod) {
  throw new Error('NlEnergieCalc (calc.js) must be loaded before app.js');
}

const {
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
  VERMINDERING_GROSS_CENTS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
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
  evaluateRuntimeWithDrafts
} = energieCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266: Atomically retract every derived output and rule trace code on invalid draft
  const DERIVED_OUTPUT_IDS = [
    'traceRuleVal',
    'annualSavingsOut',
    'monthlySavingsOut',
    'barDynVal',
    'barFixedVal',
    'barSpotVal',
    'dynUnitGrossOut',
    'dynMonthlySub',
    'breakEvenEpexOut',
    'breakEvenSub',
    'netTaxOut',
    'netTaxSub',
    'shiftGainOut',
    'shiftGainSub'
  ];

  const stateSchema = CalculatorKit.createStrictStateSchema({
    annualKwh: {
      type: 'int',
      min: 0,
      max: MAX_ANNUAL_KWH,
      default: DEFAULT_STATE.annualKwh,
      v2String: true
    },
    loadProfile: {
      type: 'enum',
      options: [...LOAD_PROFILES],
      default: DEFAULT_STATE.loadProfile
    },
    epexSpotCct: {
      type: 'int',
      min: 0,
      max: MAX_EPEX_SPOT_CCT,
      default: DEFAULT_STATE.epexSpotCct,
      v2String: true
    },
    inkoopNetCct: {
      type: 'int',
      min: 0,
      max: MAX_INKOOP_NET_CCT,
      default: DEFAULT_STATE.inkoopNetCct,
      v2String: true
    },
    dynBaseMonthlyCents: {
      type: 'int',
      min: 0,
      max: MAX_BASE_MONTHLY_CENTS,
      default: DEFAULT_STATE.dynBaseMonthlyCents,
      v2String: true
    },
    fixedUnitGrossCct: {
      type: 'int',
      min: 0,
      max: MAX_FIXED_UNIT_CCT,
      default: DEFAULT_STATE.fixedUnitGrossCct,
      v2String: true
    },
    fixedBaseMonthlyCents: {
      type: 'int',
      min: 0,
      max: MAX_BASE_MONTHLY_CENTS,
      default: DEFAULT_STATE.fixedBaseMonthlyCents,
      v2String: true
    },
    netbeheerAnnualCents: {
      type: 'int',
      min: 0,
      max: MAX_NETBEHEER_ANNUAL_CENTS,
      default: DEFAULT_STATE.netbeheerAnnualCents,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['apt1600', 'presetApt1600Btn'],
    ['home2800', 'presetHome2800Btn'],
    ['ev6000', 'presetEv6000Btn'],
    ['hpEv9000', 'presetHpEv9000Btn']
  ];

  function profileLabel(code, t) {
    if (code === 'ev') return t.profileEv;
    if (code === 'smartHpEv') return t.profileSmartHpEv;
    return t.profileStandard;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'nl-energie-dynamisch',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'annualKwhInput',
        field: 'annualKwh',
        parse: raw => parseStrictKwhInt(raw, { min: 0, max: MAX_ANNUAL_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'kwhDown',
        stepUpId: 'kwhUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_ANNUAL_KWH
      },
      {
        id: 'epexSpotInput',
        field: 'epexSpotCct',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_EPEX_SPOT_CCT }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'epexDown',
        stepUpId: 'epexUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_EPEX_SPOT_CCT
      },
      {
        id: 'inkoopNetInput',
        field: 'inkoopNetCct',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_INKOOP_NET_CCT }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'inkoopDown',
        stepUpId: 'inkoopUp',
        stepDelta: 25,
        stepMin: 0,
        stepMax: MAX_INKOOP_NET_CCT
      },
      {
        id: 'dynBaseInput',
        field: 'dynBaseMonthlyCents',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_BASE_MONTHLY_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'dynBaseDown',
        stepUpId: 'dynBaseUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_BASE_MONTHLY_CENTS
      },
      {
        id: 'fixedUnitInput',
        field: 'fixedUnitGrossCct',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_FIXED_UNIT_CCT }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'fixedUnitDown',
        stepUpId: 'fixedUnitUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_FIXED_UNIT_CCT
      },
      {
        id: 'fixedBaseInput',
        field: 'fixedBaseMonthlyCents',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_BASE_MONTHLY_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'fixedBaseDown',
        stepUpId: 'fixedBaseUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_BASE_MONTHLY_CENTS
      },
      {
        id: 'netbeheerInput',
        field: 'netbeheerAnnualCents',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_NETBEHEER_ANNUAL_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'netbeheerDown',
        stepUpId: 'netbeheerUp',
        stepDelta: 1000,
        stepMin: 0,
        stepMax: MAX_NETBEHEER_ANNUAL_CENTS
      }
    ],
    segmented: [
      {
        selector: '[data-load-profile]',
        datasetKey: 'loadProfile',
        field: 'loadProfile'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('annualSavingsOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const fmtBound = raw => {
          if (!raw) return '';
          return lang === 'nl' ? raw.replace('.', ',') : raw.replace(',', '.');
        };
        const minAttr = fmtBound(badInput?.dataset.min || '0');
        const maxAttr = fmtBound(badInput?.dataset.max || '');
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'int'
              ? t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
              : (res.errorKind === 'ct2'
                  ? t.invalidCtFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
                  : t.invalidEurFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        heroOut.classList.remove('is-negative');
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barDynFill').style.width = '0%';
        el('barFixedFill').style.width = '0%';
        el('barSpotFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const perMo = t.perMonthSuffix;
      const perYr = t.perYearSuffix;
      const isLoss = res.winnerCode < 0;
      const isTie = res.winnerCode === 0;

      heroOut.textContent = `${fmtSignedEuroCents(res.annualSavingsCents, lang)}${perYr}`;
      heroOut.classList.toggle('is-negative', isLoss);
      el('monthlySavingsOut').textContent = `${fmtSignedEuroCents(res.monthlySavingsCents, lang)}${perMo}`;

      if (isTie) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusExactTie;
      } else if (isLoss) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusFixedWinsFmt.replaceAll('{loss}', fmtEuroCents(Math.abs(res.annualSavingsCents), lang));
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusDynWinsFmt.replaceAll('{savings}', fmtSignedEuroCents(res.annualSavingsCents, lang));
      }

      // 3-way visual comparison bars (clamped safely at 0% if Vermindering makes net annual bill negative)
      const maxBar = Math.max(
        Math.max(0, res.dynTotalAnnualCents),
        Math.max(0, res.fixedTotalAnnualCents),
        Math.max(0, res.dynSpotAnnualGrossCents),
        100
      );
      const barPct = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxBar) * 100)) : 0);

      const dynFill = el('barDynFill');
      dynFill.style.width = `${barPct(res.dynTotalAnnualCents).toFixed(1)}%`;
      dynFill.classList.toggle('is-negative', isLoss);
      el('barFixedFill').style.width = `${barPct(res.fixedTotalAnnualCents).toFixed(1)}%`;
      el('barSpotFill').style.width = `${barPct(res.dynSpotAnnualGrossCents).toFixed(1)}%`;

      const dynVal = el('barDynVal');
      dynVal.textContent = fmtEuroCents(res.dynTotalAnnualCents, lang);
      dynVal.classList.toggle('negative-text', isLoss);
      dynVal.classList.toggle('accent-text', !isLoss);
      el('barFixedVal').textContent = fmtEuroCents(res.fixedTotalAnnualCents, lang);
      el('barSpotVal').textContent = fmtEuroCents(res.dynSpotAnnualGrossCents, lang);

      // 4 KPI cells
      el('dynUnitGrossOut').textContent = fmtCtFromCct(res.dynUnitGrossCct, lang);
      el('dynMonthlySub').textContent = t.kpiMonthlySubFmt.replaceAll('{monthly}', fmtEuroCents(res.dynTotalMonthlyCents, lang));

      const winnerName = isLoss ? t.tariffFixedName : t.tariffDynamicName;
      const runnerUpName = isLoss ? t.tariffDynamicName : t.tariffFixedName;

      if (!res.breakEvenPossible) {
        el('breakEvenEpexOut').textContent = t.kpiBreakEvenZeroKwh;
        el('breakEvenSub').textContent = t.kpiBreakEvenZeroSub;
      } else {
        el('breakEvenEpexOut').textContent = fmtCtFromCct(res.breakEvenEpexNetCct, lang);
        el('breakEvenSub').textContent = res.breakEvenEpexNetCct < 0
          ? t.kpiBreakEvenNegSub
          : t.kpiBreakEvenGrossSubFmt.replaceAll('{gross}', fmtCtFromCct(res.breakEvenEpexGrossCct, lang));
      }

      el('netTaxOut').textContent = `${fmtSignedEuroCents(res.netEnergyTaxGrossCents, lang)}${perYr}`;
      el('netTaxSub').textContent = t.kpiNetTaxSubFmt
        .replaceAll('{tax}', fmtEuroCents(res.energyTaxAnnualGrossCents, lang))
        .replaceAll('{credit}', fmtEuroCents(VERMINDERING_GROSS_CENTS, lang));

      el('shiftGainOut').textContent = `${fmtEuroCents(res.shiftSavingsAnnualCents, lang)}${perYr}`;
      el('shiftGainSub').textContent = res.shiftDiscountPct > 0
        ? t.kpiShiftActiveSubFmt.replaceAll('{pct}', String(res.shiftDiscountPct))
        : t.kpiShiftNoneSub;

      // Tie-aware insight copy with dedicated 0 kWh copy for all 3 outcomes
      const beNetDisp = res.breakEvenPossible ? fmtCtFromCct(res.breakEvenEpexNetCct, lang) : t.kpiBreakEvenZeroKwh;
      const beGrossDisp = res.breakEvenPossible ? fmtCtFromCct(res.breakEvenEpexGrossCct, lang) : t.kpiBreakEvenZeroKwh;
      if (isTie) {
        banner.dataset.tone = 'ok';
        if (!res.breakEvenPossible) {
          banner.textContent = t.insightTieZeroKwhFmt
            .replaceAll('{total}', fmtEuroCents(res.dynTotalAnnualCents, lang))
            .replaceAll('{dyn}', t.tariffDynamicName)
            .replaceAll('{fixed}', t.tariffFixedName);
        } else {
          banner.textContent = t.insightTieFmt
            .replaceAll('{total}', fmtEuroCents(res.dynTotalAnnualCents, lang))
            .replaceAll('{dyn}', t.tariffDynamicName)
            .replaceAll('{fixed}', t.tariffFixedName)
            .replaceAll('{beNet}', beNetDisp)
            .replaceAll('{beGross}', beGrossDisp);
        }
      } else if (isLoss) {
        banner.dataset.tone = 'negative';
        if (!res.breakEvenPossible) {
          banner.textContent = t.insightFixedWinsZeroKwhFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{runnerUp}', runnerUpName)
            .replaceAll('{loss}', fmtEuroCents(Math.abs(res.annualSavingsCents), lang))
            .replaceAll('{dynTotal}', fmtEuroCents(res.dynTotalAnnualCents, lang))
            .replaceAll('{fixedTotal}', fmtEuroCents(res.fixedTotalAnnualCents, lang));
        } else {
          banner.textContent = t.insightFixedWinsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{runnerUp}', runnerUpName)
            .replaceAll('{runnerTotal}', fmtEuroCents(res.dynTotalAnnualCents, lang))
            .replaceAll('{loss}', fmtEuroCents(Math.abs(res.annualSavingsCents), lang))
            .replaceAll('{monthly}', fmtEuroCents(Math.abs(res.monthlySavingsCents), lang))
            .replaceAll('{beNet}', beNetDisp)
            .replaceAll('{beGross}', beGrossDisp);
        }
      } else {
        banner.dataset.tone = 'ok';
        if (!res.breakEvenPossible) {
          banner.textContent = t.insightDynWinsZeroKwhFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{runnerUp}', runnerUpName)
            .replaceAll('{savings}', fmtEuroCents(res.annualSavingsCents, lang))
            .replaceAll('{dynTotal}', fmtEuroCents(res.dynTotalAnnualCents, lang))
            .replaceAll('{fixedTotal}', fmtEuroCents(res.fixedTotalAnnualCents, lang));
        } else {
          banner.textContent = t.insightDynWinsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{runnerUp}', runnerUpName)
            .replaceAll('{runnerTotal}', fmtEuroCents(res.fixedTotalAnnualCents, lang))
            .replaceAll('{savings}', fmtEuroCents(res.annualSavingsCents, lang))
            .replaceAll('{monthly}', fmtEuroCents(res.monthlySavingsCents, lang))
            .replaceAll('{beNet}', beNetDisp)
            .replaceAll('{beGross}', beGrossDisp);
        }
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: omit personal usage & tariff rates unless explicitly opted in
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const beDisplay = res.breakEvenPossible
        ? `${fmtCtFromCct(res.breakEvenEpexNetCct, lang)} (${fmtCtFromCct(res.breakEvenEpexGrossCct, lang)})`
        : t.kpiBreakEvenZeroKwh;
      const summary = t.summaryTemplate
        .replaceAll('{kwh}', fmtInt(state.annualKwh, lang))
        .replaceAll('{profile}', profileLabel(state.loadProfile, t))
        .replaceAll('{dynUnit}', fmtCtFromCct(res.dynUnitGrossCct, lang))
        .replaceAll('{dynTotal}', fmtEuroCents(res.dynTotalAnnualCents, lang))
        .replaceAll('{dynMo}', fmtEuroCents(res.dynTotalMonthlyCents, lang))
        .replaceAll('{netTax}', fmtSignedEuroCents(res.netEnergyTaxGrossCents, lang))
        .replaceAll('{shiftGain}', fmtEuroCents(res.shiftSavingsAnnualCents, lang))
        .replaceAll('{fixedUnit}', fmtCtFromCct(state.fixedUnitGrossCct, lang))
        .replaceAll('{fixedBase}', fmtEuroCents(state.fixedBaseMonthlyCents, lang))
        .replaceAll('{fixedTotal}', fmtEuroCents(res.fixedTotalAnnualCents, lang))
        .replaceAll('{fixedMo}', fmtEuroCents(res.fixedTotalMonthlyCents, lang))
        .replaceAll('{savings}', fmtSignedEuroCents(res.annualSavingsCents, lang))
        .replaceAll('{moSavings}', fmtSignedEuroCents(res.monthlySavingsCents, lang))
        .replaceAll('{be}', beDisplay);

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const rows = [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvRowKwh }, { kind: 'validated-number', minor: BigInt(state.annualKwh), digits: 0 }, { kind: 'text', value: t.csvUnitKwhYr }],
        [{ kind: 'text', value: t.csvRowProfile }, { kind: 'text', value: profileLabel(state.loadProfile, t) }, { kind: 'text', value: t.csvUnitProfile }],
        [{ kind: 'text', value: t.csvRowEpex }, { kind: 'validated-number', minor: BigInt(state.epexSpotCct), digits: 2 }, { kind: 'text', value: t.csvUnitCtNet }],
        [{ kind: 'text', value: t.csvRowEffectiveSpot }, { kind: 'validated-number', minor: BigInt(res.effectiveSpotNetMct), digits: 3 }, { kind: 'text', value: t.csvUnitCtNet }],
        [{ kind: 'text', value: t.csvRowInkoop }, { kind: 'validated-number', minor: BigInt(state.inkoopNetCct), digits: 2 }, { kind: 'text', value: t.csvUnitCtNet }],
        [{ kind: 'text', value: t.csvRowEnergiebelasting }, { kind: 'validated-number', minor: BigInt(ENERGIEBELASTING_NET_MCT), digits: 3 }, { kind: 'text', value: t.csvUnitCtNet }],
        [{ kind: 'text', value: t.csvRowDynUnitGross }, { kind: 'validated-number', minor: BigInt(res.dynUnitGrossCct), digits: 2 }, { kind: 'text', value: t.csvUnitCtGross }],
        [{ kind: 'text', value: t.csvRowDynSpotGross }, { kind: 'validated-number', minor: BigInt(res.dynSpotAnnualGrossCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowDynInkoopGross }, { kind: 'validated-number', minor: BigInt(res.dynInkoopAnnualGrossCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowEnergyTaxGross }, { kind: 'validated-number', minor: BigInt(res.energyTaxAnnualGrossCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowVermindering }, { kind: 'validated-number', minor: BigInt(-VERMINDERING_GROSS_CENTS), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowNetEnergyTax }, { kind: 'validated-number', minor: BigInt(res.netEnergyTaxGrossCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowNetbeheer }, { kind: 'validated-number', minor: BigInt(state.netbeheerAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowDynBase }, { kind: 'validated-number', minor: BigInt(res.dynBaseAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowDynTotal }, { kind: 'validated-number', minor: BigInt(res.dynTotalAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowShiftGain }, { kind: 'validated-number', minor: BigInt(res.shiftSavingsAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowFixedUnit }, { kind: 'validated-number', minor: BigInt(state.fixedUnitGrossCct), digits: 2 }, { kind: 'text', value: t.csvUnitCtGross }],
        [{ kind: 'text', value: t.csvRowFixedBase }, { kind: 'validated-number', minor: BigInt(res.fixedBaseAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowFixedTotal }, { kind: 'validated-number', minor: BigInt(res.fixedTotalAnnualCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowAnnualSavings }, { kind: 'validated-number', minor: BigInt(res.annualSavingsCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }],
        [{ kind: 'text', value: t.csvRowMonthlySavings }, { kind: 'validated-number', minor: BigInt(res.monthlySavingsCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }]
      ];
      if (res.breakEvenPossible) {
        rows.push([
          { kind: 'text', value: t.csvRowBreakEvenNet },
          { kind: 'validated-number', minor: BigInt(res.breakEvenEpexNetCct), digits: 2 },
          { kind: 'text', value: t.csvUnitCtNet }
        ]);
        rows.push([
          { kind: 'text', value: t.csvRowBreakEvenGross },
          { kind: 'validated-number', minor: BigInt(res.breakEvenEpexGrossCct), digits: 2 },
          { kind: 'text', value: t.csvUnitCtGross }
        ]);
      } else {
        rows.push([
          { kind: 'text', value: t.csvRowBreakEvenNet },
          { kind: 'text', value: t.kpiBreakEvenZeroKwh },
          { kind: 'text', value: t.csvUnitCtNet }
        ]);
      }
      return rows;
    }
  });

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = energieCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
