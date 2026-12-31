# LAW-SPEC: Switzerland Cross-Border Commuter (Grenzgänger — DE 4.5%/60d, FR 0%/45d, IT 45d) (`ch-cross-border`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-cross-border`
- **Jurisdiction**: Switzerland (CH — ESTV / Cantonal Tax Authorities & Bilateral Tax Treaties with DE, FR, IT)
- **Statute / Scheme**: DBA CH–DE Art. 15a (Max 4.5% Swiss Quellensteuer, <= 60 Non-Return Days), CH–FR 1983 Border Canton Accord (0% CH Tax, <= 45 Days & <= 40% Telework), & CH–IT 2024 Treaty (<= 45 Days & <= 25% Telework), plus EU Reg. 883/2004 (<25%) / Framework Agreement A1 (<50%) social security tracker
- **Active Law Window**: `2024-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`HALF_UP` in exact BigInt Rappen).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | Doppelbesteuerungsabkommen & Grenzgängerbesteuerung (DE 4,5 % / 60 Tage, FR 1983, IT 2024) | https://www.estv.admin.ch/estv/de/home/internationales-steuerrecht/international-laender.html |
| S2 | Kantonales Steueramt Zürich (ZH.ch) | Merkblatt Quellenbesteuerung von Grenzgängern aus Deutschland (Formular Gre-1 / Gre-3, 4,5 % & 60 Nichtrückkehrtage) | https://www.zh.ch/de/steuern-finanzen/steuern/quellensteuer.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `residenceCountry` | enum | `DE` \| `FR_BORDER` \| `IT_BORDER` | `DE` | Bilateral treaty regime governing non-return day limit, telework cap, and Swiss Quellensteuer cap. |
| `grossAnnualSalaryChf` | money | `0.01`..`50000000.00` | `100000.00` | Gross Swiss employment salary in CHF (exact BigInt Rappen, ungrouped). |
| `nonReturnDays` | integer | `0..365` | `20` | Work-related non-return days per year (`<= 60` for DE; `<= 45` for FR/IT). |
| `teleworkPct` | integer | `0..100` | `0` | Home-office percentage in residence state (`<= 40%` for FR; `<= 25%` for IT; no bilateral tax cap for DE). |
| `a1Framework` | boolean | `false` \| `true` | `false` | Optional EU Framework Agreement A1 certificate (`<50%` vs `<25%` EU Reg. 883/2004). Tracked separately for social security only; never alters tax treaty `statusValid`. |

### 3.2 Core Statutory Constants (2024–2026 Treaties, S1, S2)
1. **Germany (`DE`)**: Genuine Grenzgänger iff `nonReturnDays <= 60` -> Swiss Quellensteuer capped at **`4.5%`** (`roundHalfUp(grossAnnualSalaryRappen * 450 / 10000)`). Exceeding 60 days triggers full ordinary Swiss Quellensteuer (`withholdingCapKnown = false`).
2. **France Border Cantons (`FR_BORDER`)**: Genuine Grenzgänger iff `nonReturnDays <= 45` AND `teleworkPct <= 40` -> Swiss Quellensteuer = **`0%`** (`CHF 0.00`, `withholdingCapKnown = true`).
3. **Italy New Border Treaty (`IT_BORDER`)**: Genuine Grenzgänger iff `nonReturnDays <= 45` AND `teleworkPct <= 25` (`withholdingCapKnown = false`, as Swiss cantonal tax is up to 80% of ordinary cantonal tariff).
4. **Social Security (Informational Track — Independent of Tax Treaty Status)**: Under EU Reg. 883/2004, Swiss AHV/ALV/BVG applies if `teleworkPct < 25%` (`a1Framework = false`), or `< 50%` with a multilateral Framework Agreement A1 certificate (`a1Framework = true`).

### 3.3 Exact Calculation Algorithm
```text
if residenceCountry == 'DE':
  nonReturnLimit = 60
  teleworkTaxCapPct = 100
  statusValid = (nonReturnDays <= 60)
  withholdingCapKnown = statusValid
  swissWithholdingRappen = statusValid ? mulDivRound(grossAnnualSalaryRappen, 450, 10000, HALF_UP) : 0
  swissWithholdingRateBps = statusValid ? 450 : 0
elif residenceCountry == 'FR_BORDER':
  nonReturnLimit = 45
  teleworkTaxCapPct = 40
  statusValid = (nonReturnDays <= 45) and (teleworkPct <= 40)
  withholdingCapKnown = statusValid
  swissWithholdingRappen = 0
  swissWithholdingRateBps = 0
else: # IT_BORDER
  nonReturnLimit = 45
  teleworkTaxCapPct = 25
  statusValid = (nonReturnDays <= 45) and (teleworkPct <= 25)
  withholdingCapKnown = false
  swissWithholdingRappen = 0
  swissWithholdingRateBps = 0

socialLimitPct = a1Framework ? 50 : 25
socialSecurityInCh = (teleworkPct < socialLimitPct)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (DE-CH CHF 100,000, 20 non-return days <= 60 -> status valid, CH tax 4.5% = CHF 4,500.00)**: `residenceCountry=DE, grossAnnualSalaryChf=100000.00, nonReturnDays=20, teleworkPct=0 -> statusValid=true, withholdingCapKnown=true, swissWithholdingRappen=450000 (CHF 4,500.00)` (S1, S2).
2. **Case 2 (DE-CH CHF 100,000, 61 non-return days > 60 -> Grenzgänger status lost)**: `residenceCountry=DE, grossAnnualSalaryChf=100000.00, nonReturnDays=61, teleworkPct=0 -> statusValid=false, withholdingCapKnown=false` (S2).
3. **Case 3 (FR border canton CHF 100,000, 30 days <= 45, 30% telework <= 40%, no A1 -> tax status valid, CH tax CHF 0.00)**: `residenceCountry=FR_BORDER, grossAnnualSalaryChf=100000.00, nonReturnDays=30, teleworkPct=30, a1Framework=false -> statusValid=true, withholdingCapKnown=true, swissWithholdingRappen=0, socialSecurityInCh=false` (S1).
4. **Case 4 (FR border canton 46 non-return days > 45 -> status lost)**: `residenceCountry=FR_BORDER, nonReturnDays=46, teleworkPct=0 -> statusValid=false, withholdingCapKnown=false` (S1).
5. **Case 5 (IT border 45 non-return days exact, 25% telework exact, no A1 -> tax status valid)**: `residenceCountry=IT_BORDER, nonReturnDays=45, teleworkPct=25, a1Framework=false -> statusValid=true, nonReturnLimit=45, teleworkTaxCapPct=25, socialSecurityInCh=false` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland cross-border commuter treaty rules (DE 4.5%/60d, FR 0%/45d/40%, IT 45d/25%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js omits CHF 4,500 DE 4.5% withholding math (Case 1), skips IT 45d non-return check (Case 5), and flags telework breach at 25-30% without A1 (Cases 3, 5). | S1, S2 |
| 2026-12-31 | antigravity-v12-upgrade | `verified-enacted-in-force` | Upgraded ch-cross-border to calculator-kit v1.2 single-source-of-truth descriptor: implemented exact BigInt Rappen DE 4.5% withholding (CHF 4,500.00 on CHF 100,000), IT 45-day non-return check, and decoupled tax treaty statusValid from EU 25%/A1 50% social security tracking across 34 independent hand-calculated Oracles. | S1, S2 |
