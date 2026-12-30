# Dynamisch vs. Vast Energiecontract Calculator (NL 2026)

100% client-side, offline-capable Dutch 2026 dynamic hourly electricity contract (**EPEX Spot NL**) vs. fixed-rate contract calculator built with deterministic `BigInt` (`HALF_UP`) Euro-cent arithmetic.

## Official 2026 Statutory Parameters (`NL-National`, effective `2026-01-01`)

- **Energiebelasting Elektriciteit (Schijven 1–2: `0–10.000 kWh/yr`)**: **`€0,09161/kWh` excl. BTW** (`€0,11085/kWh` incl. 21% BTW; Belastingdienst / Rijksoverheid).
- **Vermindering Energiebelasting 2026**: **`€519,80/yr` excl. BTW** / **`€628,96/yr` incl. 21% BTW** per residential connection with `verblijfsfunctie`, applied identically to dynamic and fixed contracts (can yield a net refund at very low usage / `0 kWh`).
- **BTW (VAT)**: **21%** on EPEX Spot NL, supplier `Inkoopvergoeding`, Energiebelasting, `Vaste leveringskosten`, and `Netbeheerkosten`.
- **Netbeheerkosten 2026 (`3×25A` residential, incl. 21% BTW)**: User-editable and identical across both contracts — default Liander **`€478,04/yr`** (Stedin `€476,76/yr`, Enexis `€475,83/yr`, ACM-approved).
- **EV / Heat-Pump Load Shifting**: `0%` (Standard), `−15%` (EV Smart Charging), and `−25%` (Heat Pump + EV / Battery) apply **strictly to bare EPEX Spot NL** (rounded to `0.001 ct/kWh` `HALF_UP`), never to supplier `Inkoopvergoeding`, Energiebelasting, or fixed fees.

## Features & Privacy

- Bilingual UI (`[nl, en]`) with 18-language public directory metadata (`tools/directory-names.json`).
- Instant annual & monthly comparison, single-rounded break-even EPEX Spot (excl. & incl. 21% BTW), net energy tax after Vermindering, UTF-8 CSV export, and 1-page A4 print layout.
- Default-deny Share privacy (`privacy.share: "none"`) with explicit opt-in for sharing personal usage, rates, and `#` scenario links.
- Single-file standalone offline export (`offline.html`) and PWA support.

## Local Verification

```powershell
node --test tools/verify.mjs
```

© 2026 TaiOne · MIT License
