# HANDOFF — ch-cross-border

- **Status**: `PUBLISHED_UPGRADED_V12` (`v003` — 2026 statutory T1-URGENT fix & calculator-kit v1.2 upgrade)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs ch-cross-border`
- **Independent Jury 2.2 Audit**: **98 / 100 PASS** (Round 1, 0 P0 / 0 P1)

## Statutory Fixes Applied (`v003`)
1. Exact BigInt Rappen DE 4.5% withholding math (`grossAnnualSalaryChf * 450 / 10000`, `HALF_UP`: CHF 100,000 -> CHF 4,500.00 when `nonReturnDays <= 60`).
2. IT 2024 border treaty 45-day non-return check enforced (`nonReturnLimit = 45`, `nonReturnDays <= 45 && teleworkPct <= 25`).
3. Decoupled bilateral tax treaty `statusValid` from EU Reg. 883/2004 (`<25%`) / Framework Agreement A1 (`<50%`) social security jurisdiction so FR 30% and IT 25% telework without A1 keep `statusValid = true` while displaying an independent social-security shift warning.
