# Knowledge — `nl-energie-dynamisch`

## 🎯 願景、憲法與真人原話
- M02 能源帳單對比工具（荷蘭 2026 動態小時電價 EPEX Spot NL vs. 固定電價合約），採 `(A)` 類硬法規規格（`data-region="NL"`、`NL-National`、`Europe/Amsterdam`、`EUR`、`[nl, en]` 雙語 UI + 18 語公開名稱）。
- 最高原則：純 `BigInt` 精確歐分／毫歐分（`HALF_UP`）計算、零浮點誤差、開箱即見真實荷蘭家庭試算、100% 離線可用。

## 💡 給人看的技術真相與決策依據
- **2026 Belastingdienst Energiebelasting（Schijf 1: 0–10.000 kWh）**：未稅 `€0,09161/kWh`（含 21% BTW 為 `€0,11085/kWh`）；超過 10.000 kWh 進入 Schijf 2，因此本工具明確將上限鎖定在 `10,000 kWh` 以確保全區間 100% 法定精確。
- **2026 Vermindering Energiebelasting**：固定退稅額 `€519,80/年`（未稅）／`€628,96/年`（含 21% BTW），動態與固定合約完全相同。當用電量低於 `5,674 kWh` 時淨能源稅為負值；於 `0 kWh` 時總帳單可為負值（電費退補）。
- **負載移轉（Load Shifting）邊界**：`−15%`（EV 智慧充電）與 `−25%`（熱泵 + EV／儲能）**僅套用於裸 EPEX Spot NL 批發電價**，絕不套用於供應商 `Inkoopvergoeding`、能源稅、月租費或電網費。
- **2026 ACM Netbeheerkosten（3×25A）**：預設採 Liander `€478,04/年`（含稅），可自由編輯為 Stedin `€476,76` 或 Enexis `€475,83`；兩合約完全相同，不影響差額與損益平衡點。

## ⭐ 核心決策與踩坑解法
- `DERIVED_OUTPUT_IDS` 涵蓋 `traceRuleVal` 與全部 KPI／長條數值，草稿輸入無效時原子性全數撤回為 `—`。
- 視覺長條圖在 `0 kWh` 或超低用電出現負帳單（淨退補）時，寬度安全夾限於 `0%` 而數值保留精確負號（`−€ 67,04`）。

## 📥 近期收件區
- `v001 · Beta` 初版建置完成，待外部複核。
