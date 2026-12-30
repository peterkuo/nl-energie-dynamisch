'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-energie-dynamisch",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "NL-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Belastingdienst · Rijksoverheid · ACM (Autoriteit Consument & Markt)",
    "officialUrl": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/overige_belastingen/belastingen_op_milieugrondslag/tarieven_milieubelastingen/tabellen_tarieven_milieubelastingen",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "Belastingdienst / Rijksoverheid Tarieven Energiebelasting 2026 (geldig vanaf 01-01-2026): Elektriciteit schijven 1–2 (0 t/m 10.000 kWh; schijf 1: 0–2.900 kWh en schijf 2: 2.901–10.000 kWh hanteren hetzelfde tarief) € 0,09161/kWh excl. btw (€ 0,11085/kWh incl. 21% btw)",
      "Belastingdienst Vermindering Energiebelasting 2026 (heffingskorting per zelfstandige elektriciteitsaansluiting met verblijfsfunctie): € 519,80/jaar excl. btw (€ 628,96/jaar incl. 21% btw), identiek voor dynamische en vaste contracten",
      "Wet op de omzetbelasting 1968: 21% btw op kale leveringsprijs (EPEX Spot NL), inkoopvergoeding, energiebelasting, vaste leveringskosten en netbeheerkosten",
      "ACM (Autoriteit Consument & Markt) netbeheerkosten elektriciteit 2026 (3x25A standaard huisaansluiting incl. 21% btw): Liander € 478,04/jaar (default), Stedin € 476,76/jaar, Enexis € 475,83/jaar — vrij editierbaar en identiek voor beide contractvormen"
    ],
    "exclusions": [
      "Alleen voor kleinverbruikers in schijven 1–2 (0 t/m 10.000 kWh/jaar) met een verblijfsfunctie; verbruik boven 10.000 kWh valt in schijf 3 en wordt niet gemodelleerd. Lastverschiebung (-15% / -25%) geldt uitsluitend voor de kale EPEX Spot NL-beursprijs, nooit voor de inkoopvergoeding, energiebelasting, vaste leveringskosten of netbeheerkosten. Terugleverkosten voor zonnepanelen en saldering worden niet afzonderlijk gesimuleerd."
    ],
    "assumptions": [
      "Alle bedragen worden exact in eurocent (BigInt, HALF_UP) berekend; 2026 energiebelasting schijven 1–2 is exact 9,161 ct/kWh (9161 mct/kWh) excl. btw, btw is exact 21% (x 121 / 100), vermindering energiebelasting is exact € 628,96/jaar (62896 cent) incl. btw."
    ]
  },
  "ruleSets": [
    {
      "id": "nl-energie-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualKwh",
      "type": "integer",
      "min": "0",
      "max": "10000",
      "default": "2800",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "loadProfile",
      "type": "enum",
      "options": [
        "standard",
        "ev",
        "smartHpEv"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "epexSpotCt",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "8000",
      "default": "8,50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "inkoopNetCt",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "2500",
      "default": "1,50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "dynBaseMonthlyEur",
      "type": "money",
      "min": "0",
      "max": "10000",
      "default": "6,99",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fixedUnitGrossCt",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "12000",
      "default": "27,50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fixedBaseMonthlyEur",
      "type": "money",
      "min": "0",
      "max": "10000",
      "default": "8,99",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netbeheerAnnualEur",
      "type": "money",
      "min": "0",
      "max": "150000",
      "default": "478,04",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "apt-1600-fixed-wins",
      "kind": "synthetic",
      "values": {
        "annualKwh": "1600",
        "loadProfile": "standard",
        "epexSpotCt": "10,50",
        "inkoopNetCt": "1,50",
        "dynBaseMonthlyEur": "8,99",
        "fixedUnitGrossCt": "24,50",
        "fixedBaseMonthlyEur": "5,99",
        "netbeheerAnnualEur": "478,04"
      }
    },
    {
      "id": "home-2800-standard",
      "kind": "synthetic",
      "values": {
        "annualKwh": "2800",
        "loadProfile": "standard",
        "epexSpotCt": "8,50",
        "inkoopNetCt": "1,50",
        "dynBaseMonthlyEur": "6,99",
        "fixedUnitGrossCt": "27,50",
        "fixedBaseMonthlyEur": "8,99",
        "netbeheerAnnualEur": "478,04"
      }
    },
    {
      "id": "ev-6000-dynamic-wins",
      "kind": "synthetic",
      "values": {
        "annualKwh": "6000",
        "loadProfile": "ev",
        "epexSpotCt": "8,50",
        "inkoopNetCt": "1,50",
        "dynBaseMonthlyEur": "6,99",
        "fixedUnitGrossCt": "27,00",
        "fixedBaseMonthlyEur": "8,99",
        "netbeheerAnnualEur": "478,04"
      }
    },
    {
      "id": "hp-ev-9000-big-savings",
      "kind": "synthetic",
      "values": {
        "annualKwh": "9000",
        "loadProfile": "smartHpEv",
        "epexSpotCt": "8,50",
        "inkoopNetCt": "1,50",
        "dynBaseMonthlyEur": "6,99",
        "fixedUnitGrossCt": "27,00",
        "fixedBaseMonthlyEur": "8,99",
        "netbeheerAnnualEur": "478,04"
      }
    }
  ],
  "params": {
    "nl2026": {
      "maxAnnualKwh": "10000",
      "maxEpexSpotCct": "8000",
      "maxInkoopNetCct": "2500",
      "maxBaseMonthlyCents": "10000",
      "maxFixedUnitCct": "12000",
      "maxNetbeheerAnnualCents": "150000",
      "energiebelastingNetMct": "9161",
      "verminderingNetCents": "51980",
      "verminderingGrossCents": "62896",
      "vatFactorPct": "121",
      "profileTable": {
        "standard": {
          "spotFactorPct": "100",
          "shiftDiscountPct": "0"
        },
        "ev": {
          "spotFactorPct": "85",
          "shiftDiscountPct": "15"
        },
        "smartHpEv": {
          "spotFactorPct": "75",
          "shiftDiscountPct": "25"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.annualKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualKwh",
      "errorField": "annualKwh"
    },
    {
      "id": "checkedEpexSpotCct",
      "op": "round.clamp",
      "args": [
        "$in.epexSpotCt"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxEpexSpotCct",
      "errorField": "epexSpotCt"
    },
    {
      "id": "checkedInkoopNetCct",
      "op": "round.clamp",
      "args": [
        "$in.inkoopNetCt"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxInkoopNetCct",
      "errorField": "inkoopNetCt"
    },
    {
      "id": "checkedDynBaseCents",
      "op": "round.clamp",
      "args": [
        "$in.dynBaseMonthlyEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxBaseMonthlyCents",
      "errorField": "dynBaseMonthlyEur"
    },
    {
      "id": "checkedFixedUnitGrossCct",
      "op": "round.clamp",
      "args": [
        "$in.fixedUnitGrossCt"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxFixedUnitCct",
      "errorField": "fixedUnitGrossCt"
    },
    {
      "id": "checkedFixedBaseCents",
      "op": "round.clamp",
      "args": [
        "$in.fixedBaseMonthlyEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxBaseMonthlyCents",
      "errorField": "fixedBaseMonthlyEur"
    },
    {
      "id": "checkedNetbeheerCents",
      "op": "round.clamp",
      "args": [
        "$in.netbeheerAnnualEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxNetbeheerAnnualCents",
      "errorField": "netbeheerAnnualEur"
    },
    {
      "id": "spotFactorPct",
      "op": "lookup.exact",
      "args": [
        "$p.profileTable",
        "$in.loadProfile"
      ],
      "field": "spotFactorPct"
    },
    {
      "id": "shiftDiscountPct",
      "op": "lookup.exact",
      "args": [
        "$p.profileTable",
        "$in.loadProfile"
      ],
      "field": "shiftDiscountPct"
    },
    {
      "id": "epexSpotRawMct",
      "op": "math.mul",
      "args": [
        "$n.checkedEpexSpotCct",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "effectiveSpotNetMct",
      "op": "math.mulDivRound",
      "args": [
        "$n.epexSpotRawMct",
        "$n.spotFactorPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "inkoopNetMct",
      "op": "math.mul",
      "args": [
        "$n.checkedInkoopNetCct",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "fixedNonSpotNetMct",
      "op": "math.add",
      "args": [
        "$p.energiebelastingNetMct",
        "$n.inkoopNetMct"
      ]
    },
    {
      "id": "dynUnitNetMct",
      "op": "math.add",
      "args": [
        "$n.effectiveSpotNetMct",
        "$n.fixedNonSpotNetMct"
      ]
    },
    {
      "id": "unshiftedUnitNetMct",
      "op": "math.add",
      "args": [
        "$n.epexSpotRawMct",
        "$n.fixedNonSpotNetMct"
      ]
    },
    {
      "id": "dynUnitGrossCct",
      "op": "math.mulDivRound",
      "args": [
        "$n.dynUnitNetMct",
        "$p.vatFactorPct",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dynEnergyNetMctTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.dynUnitNetMct"
      ]
    },
    {
      "id": "dynEnergyAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.dynEnergyNetMctTotal",
        "$p.vatFactorPct",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unshiftedEnergyNetMctTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.unshiftedUnitNetMct"
      ]
    },
    {
      "id": "unshiftedEnergyAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.unshiftedEnergyNetMctTotal",
        "$p.vatFactorPct",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftSavingsAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.unshiftedEnergyAnnualCents",
        "$n.dynEnergyAnnualCents"
      ]
    },
    {
      "id": "spotNetMctTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.effectiveSpotNetMct"
      ]
    },
    {
      "id": "dynSpotAnnualGrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.spotNetMctTotal",
        "$p.vatFactorPct",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "inkoopNetMctTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.inkoopNetMct"
      ]
    },
    {
      "id": "dynInkoopAnnualGrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.inkoopNetMctTotal",
        "$p.vatFactorPct",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "energyTaxNetMctTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$p.energiebelastingNetMct"
      ]
    },
    {
      "id": "energyTaxAnnualGrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.energyTaxNetMctTotal",
        "$p.vatFactorPct",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netEnergyTaxGrossCents",
      "op": "math.sub",
      "args": [
        "$n.energyTaxAnnualGrossCents",
        "$p.verminderingGrossCents"
      ]
    },
    {
      "id": "dynBaseAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.checkedDynBaseCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "dynBeforeNetbeheerCents",
      "op": "math.add",
      "args": [
        "$n.dynEnergyAnnualCents",
        "$n.dynBaseAnnualCents"
      ]
    },
    {
      "id": "dynBeforeCreditCents",
      "op": "math.add",
      "args": [
        "$n.dynBeforeNetbeheerCents",
        "$n.checkedNetbeheerCents"
      ]
    },
    {
      "id": "dynTotalAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.dynBeforeCreditCents",
        "$p.verminderingGrossCents"
      ]
    },
    {
      "id": "dynTotalMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.dynTotalAnnualCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fixedEnergyAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedFixedUnitGrossCct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fixedBaseAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.checkedFixedBaseCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "fixedBeforeNetbeheerCents",
      "op": "math.add",
      "args": [
        "$n.fixedEnergyAnnualCents",
        "$n.fixedBaseAnnualCents"
      ]
    },
    {
      "id": "fixedBeforeCreditCents",
      "op": "math.add",
      "args": [
        "$n.fixedBeforeNetbeheerCents",
        "$n.checkedNetbeheerCents"
      ]
    },
    {
      "id": "fixedTotalAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.fixedBeforeCreditCents",
        "$p.verminderingGrossCents"
      ]
    },
    {
      "id": "fixedTotalMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.fixedTotalAnnualCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualSavingsCents",
      "op": "math.sub",
      "args": [
        "$n.fixedTotalAnnualCents",
        "$n.dynTotalAnnualCents"
      ]
    },
    {
      "id": "monthlySavingsCents",
      "op": "math.divRound",
      "args": [
        "$n.annualSavingsCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isDynamicWinner",
      "op": "logic.gt",
      "args": [
        "$n.annualSavingsCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isExactTie",
      "op": "logic.eq",
      "args": [
        "$n.annualSavingsCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tieOrFixedCode",
      "op": "logic.if",
      "args": [
        "$n.isExactTie",
        {
          "int": "0"
        },
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "winnerCode",
      "op": "logic.if",
      "args": [
        "$n.isDynamicWinner",
        {
          "int": "1"
        },
        "$n.tieOrFixedCode"
      ]
    },
    {
      "id": "breakEvenPossible",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "budgetGrossCents",
      "op": "math.sub",
      "args": [
        "$n.fixedBeforeNetbeheerCents",
        "$n.dynBaseAnnualCents"
      ]
    },
    {
      "id": "budgetScaled",
      "op": "math.mul",
      "args": [
        "$n.budgetGrossCents",
        {
          "int": "100000"
        }
      ]
    },
    {
      "id": "kwhTimesVat",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$p.vatFactorPct"
      ]
    },
    {
      "id": "fixedNonSpotScaled",
      "op": "math.mul",
      "args": [
        "$n.kwhTimesVat",
        "$n.fixedNonSpotNetMct"
      ]
    },
    {
      "id": "beRawDiff",
      "op": "math.sub",
      "args": [
        "$n.budgetScaled",
        "$n.fixedNonSpotScaled"
      ]
    },
    {
      "id": "beNumerator",
      "op": "math.mul",
      "args": [
        "$n.beRawDiff",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "beDenominatorRaw",
      "op": "math.mul",
      "args": [
        "$n.kwhTimesVat",
        "$n.spotFactorPct"
      ]
    },
    {
      "id": "safeBeDen",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.beDenominatorRaw",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawBreakEvenEpexNetCct",
      "op": "math.divRound",
      "args": [
        "$n.beNumerator",
        "$n.safeBeDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "breakEvenEpexNetCct",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.rawBreakEvenEpexNetCct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "kwhTimesSpotFactor",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.spotFactorPct"
      ]
    },
    {
      "id": "beGrossDenRaw",
      "op": "math.mul",
      "args": [
        "$n.kwhTimesSpotFactor",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "safeBeGrossDen",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.beGrossDenRaw",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawBreakEvenEpexGrossCct",
      "op": "math.divRound",
      "args": [
        "$n.beNumerator",
        "$n.safeBeGrossDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "breakEvenEpexGrossCct",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.rawBreakEvenEpexGrossCct",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "spotFactorPct",
      "ref": "$n.spotFactorPct",
      "type": "integer"
    },
    {
      "id": "shiftDiscountPct",
      "ref": "$n.shiftDiscountPct",
      "type": "integer"
    },
    {
      "id": "effectiveSpotNetMct",
      "ref": "$n.effectiveSpotNetMct",
      "type": "integer"
    },
    {
      "id": "dynUnitNetMct",
      "ref": "$n.dynUnitNetMct",
      "type": "integer"
    },
    {
      "id": "dynUnitGrossCct",
      "ref": "$n.dynUnitGrossCct",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "dynSpotAnnualGrossCents",
      "ref": "$n.dynSpotAnnualGrossCents",
      "type": "money"
    },
    {
      "id": "dynInkoopAnnualGrossCents",
      "ref": "$n.dynInkoopAnnualGrossCents",
      "type": "money"
    },
    {
      "id": "energyTaxAnnualGrossCents",
      "ref": "$n.energyTaxAnnualGrossCents",
      "type": "money"
    },
    {
      "id": "netEnergyTaxGrossCents",
      "ref": "$n.netEnergyTaxGrossCents",
      "type": "money"
    },
    {
      "id": "dynEnergyAnnualCents",
      "ref": "$n.dynEnergyAnnualCents",
      "type": "money"
    },
    {
      "id": "dynBaseAnnualCents",
      "ref": "$n.dynBaseAnnualCents",
      "type": "money"
    },
    {
      "id": "dynTotalAnnualCents",
      "ref": "$n.dynTotalAnnualCents",
      "type": "money"
    },
    {
      "id": "dynTotalMonthlyCents",
      "ref": "$n.dynTotalMonthlyCents",
      "type": "money"
    },
    {
      "id": "shiftSavingsAnnualCents",
      "ref": "$n.shiftSavingsAnnualCents",
      "type": "money"
    },
    {
      "id": "fixedEnergyAnnualCents",
      "ref": "$n.fixedEnergyAnnualCents",
      "type": "money"
    },
    {
      "id": "fixedBaseAnnualCents",
      "ref": "$n.fixedBaseAnnualCents",
      "type": "money"
    },
    {
      "id": "fixedTotalAnnualCents",
      "ref": "$n.fixedTotalAnnualCents",
      "type": "money"
    },
    {
      "id": "fixedTotalMonthlyCents",
      "ref": "$n.fixedTotalMonthlyCents",
      "type": "money"
    },
    {
      "id": "annualSavingsCents",
      "ref": "$n.annualSavingsCents",
      "type": "money"
    },
    {
      "id": "monthlySavingsCents",
      "ref": "$n.monthlySavingsCents",
      "type": "money"
    },
    {
      "id": "winnerCode",
      "ref": "$n.winnerCode",
      "type": "integer"
    },
    {
      "id": "breakEvenPossible",
      "ref": "$n.breakEvenPossible",
      "type": "boolean"
    },
    {
      "id": "breakEvenEpexNetCct",
      "ref": "$n.breakEvenEpexNetCct",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "breakEvenEpexGrossCct",
      "ref": "$n.breakEvenEpexGrossCct",
      "type": "decimal",
      "scale": 2
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "annualSavingsCents",
          "dynUnitGrossCct",
          "breakEvenEpexNetCct",
          "netEnergyTaxGrossCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NL-ENERGIE-01-DEFAULT-HOME-2800KWH-STANDARD",
      "NL-ENERGIE-02-APT-1600KWH-FIXED-WINS",
      "NL-ENERGIE-03-EV-6000KWH-SHIFT-15PCT",
      "NL-ENERGIE-04-HP-EV-9000KWH-SHIFT-25PCT",
      "NL-ENERGIE-05-ZERO-KWH-NET-REFUND",
      "NL-ENERGIE-06-ZERO-EPEX-SPOT-FLOOR",
      "NL-ENERGIE-07-HIGH-EPEX-SPIKE-24CT-FIXED-WINS",
      "NL-ENERGIE-08-EXACT-TIE-ZERO-SAVINGS",
      "NL-ENERGIE-09-SHIFTING-ONLY-AFFECTS-SPOT-NOT-INKOOP",
      "NL-ENERGIE-10-TAX-CREDIT-CROSSOVER-5674-VS-5675KWH",
      "NL-ENERGIE-11-STEDIN-VS-LIANDER-NETBEHEER-INVARIANCE",
      "NL-ENERGIE-12-MAX-BOUNDARY-10000KWH",
      "NL-ENERGIE-13-NEGATIVE-BREAKEVEN-EPEX",
      "NL-ENERGIE-14-ZERO-FIXED-TARIFF-GUARD",
      "NL-ENERGIE-15-SMALL-SINGLE-1000KWH-EV-SHIFT",
      "NL-ENERGIE-16-ROUNDING-HALF-UP-CHECK-1234KWH"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
