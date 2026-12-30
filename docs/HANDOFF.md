# Handoff — `nl-energie-dynamisch` (`v001 · Beta`)

- **Region & Class**: `(A)`-class `data-region="NL"`, `NL-National`, `Europe/Amsterdam`, `EUR` (`moneyDigits: 2`), UI `[nl, en]` + 18-language `tools/directory-names.json`.
- **R219 Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v001"`).
- **Verified 2026 Statutory Tax & Grid Rates (`2026-01-01`)**:
  - `belastingdienst.nl` / `rijksoverheid.nl`: **Energiebelasting Elektriciteit Schijven 1–2 (`0–10.000 kWh/yr`)** = **`€0,09161/kWh` excl. BTW** (`9,161 ct/kWh`, `€0,11085/kWh` incl. 21% BTW; Schijf 1 `0–2.900 kWh` and Schijf 2 `2.901–10.000 kWh` share the same statutory rate).
  - `belastingdienst.nl` / `rijksoverheid.nl`: **Vermindering Energiebelasting 2026** (fixed tax credit per residential connection with `verblijfsfunctie`) = **`€519,80/yr` excl. BTW** / **`€628,96/yr` incl. 21% BTW** (identical across dynamic & fixed contracts; can produce a net refund at very low usage / `0 kWh`).
  - **21% BTW** (`Wet op de omzetbelasting 1968`): Applied to EPEX Spot NL, supplier `Inkoopvergoeding`, Energiebelasting, `Vaste leveringskosten`, and `Netbeheerkosten`.
  - `acm.nl` / regional DSOs (`3×25A` residential connection, incl. 21% BTW): Liander `€478,04/yr` (default), Stedin `€476,76/yr`, Enexis `€475,83/yr` (user-editable, identical across both contracts).
- **Status**: `v001 · Beta` built with `calculator-kit` + R266 guardrails (`DERIVED_OUTPUT_IDS` incl. `traceRuleVal`, `lookup.exact`, 16 independent hand-calculated Oracles, 8 R230 probes, default-deny Share, localized CSV, tie-aware & 0 kWh net-refund insight copy). Lock held open awaiting external review.

- **Codex R2 Audit**: PASS (98/100, 0 P0 / 0 P1) — Belastingdienst 2026 Energiebelasting (€0.09161/kWh), Vermindering (€628.96), 21% BTW, ACM Netbeheerkosten & 16/16 Oracles verified. Ready for GH 發布員 single-line repo creation & GitHub Pages publish.

