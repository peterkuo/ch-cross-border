# CH Cross-Border Permit & Tax (`ch-cross-border`)

**Live App** *(pending GH release)*: `https://peterkuo.github.io/ch-cross-border/` · **Public Directory**: `https://peterkuo.github.io/webApps/`

A 100% client-side, offline-capable compliance & tax threshold checker for Swiss **Permit G (Grenzgänger / Frontalier / Frontaliere)** cross-border commuters residing in **Germany (`DE`)**, **France (`FR`)**, or **Italy (`IT`)** (`CH` region only).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or social security advice. Constants reflect 2025–2026 Swiss bilateral tax treaties and EU/EFTA social security rules.

## Features

- **Country & Canton/Border Regime Rules**:
  - **Germany (`DE`)**: CH–DE Art. 15a DTA **4.5% Swiss Quellensteuer cap** (requires Gre-1 certificate) and the **60-day non-return rule** (`60-Tage-Regel`).
  - **France (`FR`)**: Canton-dependent regimes — **8 Accord cantons** (`BE, BS, BL, JU, NE, SO, VD, VS`: 0% CH / 100% FR tax with ≤45 non-return nights), **Geneva (`GE`)**, and **other cantons**, plus the **40% telework tax cap**.
  - **Italy (`IT`)**: **20 km border zone** (`Fascia di confine`) — new regime (hired ≥18 Jul 2023: 80% CH + IT IRPEF with €10,000 allowance), old regime (100% CH, IT exempt), and outside-zone rules, plus the **25% telework cap**.
- **Social Security (AHV/BVG) Thresholds**: Compare **25% standard EU Reg. 883/2004** vs. **<50% Multilateral Telework Framework Agreement (A1)**.
- **Weekly Return Check**: Verifies the core Permit G weekly return requirement (`≥1×/week`).
- **100% Local & Offline**: Preferences and inputs remain in browser `localStorage`. Zero external runtime CDNs.
- **Languages**: Supports German (`de`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`CH`).

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
