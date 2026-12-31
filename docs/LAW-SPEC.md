# LAW-SPEC: Switzerland Cross-Border Commuter (Grenzgänger — DE 4.5%/60d, FR 0%/45d, IT 45d) (`ch-cross-border`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-cross-border`
- **Jurisdiction**: Switzerland (CH — ESTV / Cantonal Tax Authorities & Bilateral Tax Treaties with DE, FR, IT)
- **Statute / Scheme**: DBA CH–DE Art. 15a (Max 4.5% Swiss Quellensteuer, <= 60 Non-Return Days), CH–FR 1983 Border Canton Accord (0% CH Tax, <= 45 Days & <= 40% Telework), & CH–IT 2024 Treaty (<= 45 Days & <= 25% Telework)
- **Active Law Window**: `2024-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | Doppelbesteuerungsabkommen & Grenzgängerbesteuerung (DE 4,5 % / 60 Tage, FR 1983, IT 2024) | https://www.estv.admin.ch/estv/de/home/internationales-steuerrecht/international-laender.html |
| S2 | Kantonales Steueramt Zürich (ZH.ch) | Merkblatt Quellenbesteuerung von Grenzgängern aus Deutschland (Formular Gre-1 / Gre-3, 4,5 % & 60 Nichtrückkehrtage) | https://www.zh.ch/de/steuern-finanzen/steuern/quellensteuer.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `residenceCountry` | enum | `DE` \| `FR_BORDER` \| `IT_BORDER` | `DE` | Bilateral treaty regime governing non-return day limit and Swiss Quellensteuer cap. |
| `grossAnnualSalaryChf` | number | `> 0` | `100000` | Gross Swiss employment salary in CHF. |
| `nonReturnDays` | integer | `0..365` | `20` | Work-related non-return days per year (`<= 60` for DE; `<= 45` for FR/IT). |
| `teleworkPct` | number | `0..100` | `0` | Home-office percentage in residence state (`<= 40%` for FR; `<= 25%` for IT). |

### 3.2 Core Statutory Constants (2026 Treaties, S1, S2)
1. **Germany (`DE`)**: Genuine Grenzgänger iff `nonReturnDays <= 60` -> Swiss Quellensteuer capped at **`4.5%`** (`grossAnnualSalaryChf * 0.045`). Exceeding 60 days triggers full ordinary Swiss Quellensteuer.
2. **France Border Cantons (`FR_BORDER`)**: Genuine Grenzgänger iff `nonReturnDays <= 45` AND `teleworkPct <= 40` -> Swiss Quellensteuer = **`0%`**.
3. **Italy New Border Treaty (`IT_BORDER`)**: Genuine Grenzgänger iff `nonReturnDays <= 45` AND `teleworkPct <= 25`.

### 3.3 Exact Calculation Algorithm
```text
if residenceCountry == 'DE':
  statusValid = (nonReturnDays <= 60)
  swissWithholdingChf = statusValid ? round2(grossAnnualSalaryChf * 0.045) : null
elif residenceCountry == 'FR_BORDER':
  statusValid = (nonReturnDays <= 45) and (teleworkPct <= 40)
  swissWithholdingChf = statusValid ? 0 : null
else: # IT_BORDER
  statusValid = (nonReturnDays <= 45) and (teleworkPct <= 25)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (DE-CH CHF 100,000, 20 non-return days <= 60 -> status valid, CH tax 4.5% = CHF 4,500.00)**: `residenceCountry=DE, grossAnnualSalaryChf=100000, nonReturnDays=20, statusValid=true, swissWithholdingChf=4500` (S1, S2).
2. **Case 2 (DE-CH CHF 100,000, 61 non-return days > 60 -> Grenzgänger status lost)**: `residenceCountry=DE, grossAnnualSalaryChf=100000, nonReturnDays=61, statusValid=false` (S2).
3. **Case 3 (FR border canton CHF 100,000, 30 days <= 45, 30% telework <= 40% -> valid, CH tax CHF 0)**: `residenceCountry=FR_BORDER, grossAnnualSalaryChf=100000, nonReturnDays=30, teleworkPct=30, statusValid=true, swissWithholdingChf=0` (S1).
4. **Case 4 (FR border canton 46 non-return days > 45 -> status lost)**: `residenceCountry=FR_BORDER, nonReturnDays=46, teleworkPct=0, statusValid=false` (S1).
5. **Case 5 (IT border 45 non-return days exact, 25% telework exact -> status valid)**: `residenceCountry=IT_BORDER, nonReturnDays=45, teleworkPct=25, statusValid=true` (S1).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `HIGH`): `calc.js` (lines 6-17, 79-144) matches DE 60d/4.5% and FR 45d/40% flags, but omits `grossAnnualSalaryChf` `CHF 4,500.00` withholding math (Case 1), skips IT 45d non-return check (`nonReturnLimit=null`, Case 5), and flags `overallStatus=breach` at 25%-30% telework unless A1 is enabled (Cases 3 & 5).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland cross-border commuter treaty rules (DE 4.5%/60d, FR 0%/45d/40%, IT 45d/25%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js omits CHF 4,500 DE 4.5% withholding math (Case 1), skips IT 45d non-return check (Case 5), and flags telework breach at 25-30% without A1 (Cases 3, 5). | S1, S2 |
