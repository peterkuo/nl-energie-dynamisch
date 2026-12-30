# LAW-SPEC — `nl-energie-dynamisch` (`Nederland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `nl-energie-dynamisch`
- **Primary Model / Region**: `M02` · `NL` (`timeZone`: `Europe/Amsterdam`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `R0-VERIFIED` (Checked At: `2026-12-31`)
- **Rule pin**: NL.EB@2026 (S1–S2), NL.Network.3x25@2026 (S3–S5), NL.Dynamic@2026 (S6–S7). Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `1a7430830ee098f60d8f39316491a303344d675dd41a2d60310cee15815f18b3`.
- **Review**: Independent second review confirmed the dated primary schedules, reference calculations and runtime outputs within the scope in section 6.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Belastingdienst, Belasting op elektriciteit and Belastingvermindering | 2026 | `in-force` | https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/overige_belastingen/belastingen_op_milieugrondslag/energiebelasting/ |
| S2 | Rijksoverheid, residential charges, VAT and refund | 2026 | `in-force` | https://www.rijksoverheid.nl/themas/economie/bescherming-van-consumenten/vraag-en-antwoord/energie-thuis/opbouw-energierekening |
| S3 | Liander, metered electricity annual network tariff | 2026 | `in-force` | https://www.liander.nl/-/media/files/tarieven/consument/2026/jaarlijkse-netwerkkosten-stroom-2026-v10.pdf#page=1 |
| S4 | Stedin, small user tariff, worked example p.6 | 2026 | `in-force` | https://www.stedin.net/-/media/project/online/files/tarieven/tarieven-2026/tarieven-2026_elektriciteit_kleinverbruik.pdf?rev=1e143278607f4e88b2cba34704d6dd62#page=6 |
| S5 | Enexis, netbeheerkosten p.3 | 2026 | `in-force` | https://www.enexis.nl/-/media/enexis-nl/pdf-documents/tarieven/tarieven-consument/2026/ptkv-elektriciteit--01012026v10.pdf?rev=5f14890016074e0e8739d4bc263a1721#page=3 |
| S6 | ACM ConsuWijzer, dynamic supply terms | 2026 guidance | `in-force` | https://consument.acm.nl/vergelijken-en-overstappen/energie/aanbod-op-maat |
| S7 | EPEX SPOT and market coupling partners, quarter-hour MTU | 2025 transition, applicable 2026 | `in-force` | https://www.epexspot.com/sites/default/files/download_center_files/SDAC%20PR%20-%2015-Minute%20MTU%20in%20SDAC%20-%20implemented.pdf#page=1 |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

Nederland, kalenderjaar 2026, euro. S1 reguliere elektriciteitstarieven exclusief btw. Schijven zijn marginaal per aansluiting.

| Jaarverbruik kWh | Energiebelasting per kWh |
|---|---:|
| 0 t/m 2.900 | €0,09161 |
| boven 2.900 t/m 10.000 | €0,09161 |
| boven 10.000 t/m 50.000 | €0,06671 |
| boven 50.000 t/m 10.000.000 | €0,03735 |
| boven 10.000.000, niet-zakelijk | €0,00379 |
| boven 10.000.000, zakelijk | €0,00310 |

S1–S2. Belastingvermindering €519,80 exclusief btw bij een elektriciteitsaansluiting in een gebouw met verblijfsfunctie. Btw 21% over de gehele rekening, inclusief energiebelasting en vermindering. Dus €628,958 bruto korting en €0,1108481/kWh bruto belasting in de eerste twee schijven. Ook bij laag verbruik wordt een overschot teruggegeven.

S3–S5. Bestaande bemeten huishoudelijke aansluiting 3 × 25 A, per jaar inclusief btw. Liander €478,0420, Stedin €476,7642, Enexis €475,8337. Selecteer de geldende netbeheerder en capaciteit. Deze bedragen zijn geen landelijk vast tarief.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Voor verbruik Q bereken T als de som van de kWh per schijf maal het tarief. R = 519,80 indien gerechtigd, anders 0. Netto belasting inclusief btw = 1,21 × (T − R).
2. Met slimme meter en dynamisch contract geldt de gewogen inkoopprijs p = som(kWh per tijdvak × prijs per tijdvak) / Q, exclusief btw in €/kWh. Deel €/MWh door 1.000. Het contract bepaalt uur of kwartier (S6–S7). Laat bij Q = 0 de variabele kosten weg.
3. Met toeslag a exclusief btw per kWh, vaste leverancierskosten D en V per jaar inclusief btw en netkosten N inclusief btw: dynamisch = 1,21 × [Q × (p + a) + T − R] + D + N. Vast bij een all-in prijs f inclusief belasting en btw = Q × f + V + N − 1,21 × R. Tel de energiebelasting niet dubbel. Bij een kale vaste prijs vervangt die prijs (p + a) in de eerste formule.
4. Omslagpunt voor Q > 0, effectieve p zonder btw = (f + (V − D) / Q) / 1,21 − a − T / Q. Voor een procentuele scenarioverlaging r op een positieve kale prijs is de bijbehorende oorspronkelijke prijs p / (1 − r). Netkosten en vermindering vallen weg. Bij Q = 0 bestaat geen uniek omslagpunt.
5. Houd vijf decimalen aan voor de kale wettelijke belasting. Gebruik de getoonde jaarprijs van de netbeheerder op centen, bereken verder zonder tussentijdse afronding en rond de voorbeeldrekening op centen, halve cent van nul af. S1–S7 leggen geen universele volgorde voor alle factuurregels vast.

### 3.3 Eligibility, Exceptions & Exclusions

Volledig jaar, één woning, één reguliere aansluiting, inkoop zonder teruglevering. Geen gedeeltelijk jaar, zakelijke regeling, gas, zonnepanelen, saldering, apart laadpunttarief of verzwaring. Vergelijk uitsluitend dezelfde aansluiting en hoeveelheid.

**Statutory Rules vs Local Conventions / Product Assumptions**: Een vast jaarprofiel, gelijkblijvende fees en een procentuele verlaging van alleen de kale marktprijs zijn aannames. De prijsval is geen gegarandeerde besparing voor een auto of warmtepomp. Een kwartierprijs kan afwijken van een uurgemiddelde. Met werkelijke contracten geldt de gemeten tijdsverdeling.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

S1–S7. Woning met vermindering, N = €478,04, D = V = €120, p = €0,10, a = €0,02, f = €0,30. Vermenigvuldig alleen p met de gegeven scenariofactor. De vaste term is 598,04 − 628,958 = −30,918.

1. **Case 1 (0 kWh)**: Geen variabele kosten. Beide jaarbedragen = 598,04 − 519,80 × 1,21 → **−€30,92**.
2. **Case 2 (2.900 kWh)**: T = 2.900 × 0,09161 = 265,669. Dynamisch (348 + 265,669) × 1,21 − 30,918 → **€711,62**. Vast 870 − 30,918 → **€839,08**. Omslagpunt 0,30 / 1,21 − 0,02 − 0,09161 = **13,632388… ct/kWh**.
3. **Case 3 (2.901 kWh, 15% verschuiving)**: T = 265,669 + 0,09161. Dynamisch (2.901 × 0,105 + 265,76061) × 1,21 − 30,918 → **€659,22**. Vast 870,30 − 30,918 → **€839,38**.
4. **Case 4 (10.000 kWh, 25% verschuiving)**: T = 916,10. Dynamisch (950 + 916,10) × 1,21 − 30,918 → **€2.227,06**. Vast 3.000 − 30,918 → **€2.969,08**.
5. **Case 5 (10.001 kWh, grenscontrole zonder verschuiving)**: T = 916,10 + 0,06671 = 916,16671. Dynamisch (1.200,12 + 916,16671) × 1,21 − 30,918 → **€2.529,79**. Een model met alleen schijven 1–2 moet dit verbruik afwijzen.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Elektriciteitstarieven en vermindering 2026 | `verified-enacted-in-force` | S1, S2 | Jaarbedragen en volledige schijven vastgelegd. |
| 2026-12-31 | Netkosten 3 × 25 A | `verified-enacted-in-force` | S3–S5 | Per beheerder onderscheiden. |
| 2026-12-31 | Kwartiermarkt versus uurtarief | `misread-or-false-alarm` | S6, S7 | Controleer het contract voor de tijdseenheid. De vergelijking werkt met een gewogen gemiddelde. |

- **MATCH voor de getoonde vergelijking tot 10.000 kWh.** Na de eerste controle zijn calc.js en tools/calculator-kit/descriptor.json vergeleken met S1–S7. De twee belastingschijven, vermindering en btw komen overeen. Jaarbedragen dynamisch/vast in centen: −3092/−3092, 71162/83908, 65922/83938, 222706/296908. Omslagpunten exclusief btw voor de drie positieve gevallen zijn respectievelijk 13,63, 16,04 en 18,18 ct/kWh. Bij nul verbruik geen omslagpunt.
- 10.001 kWh gaf outOfRange. Op 2026-01-01 en 2026-12-31 was het model geldig, op 2025-12-31 en 2027-01-01 niet. De verschoven spotprijs wordt als modelkeuze eerst op 0,001 ct/kWh afgerond. Het model gebruikt één gemiddelde en geen werkelijke kwartier- of uurreeks. Afwijkingen door factuurafronding of een afwijkend verbruiksprofiel blijven mogelijk. Onafhankelijke tweede controle afgerond binnen deze reikwijdte.

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
