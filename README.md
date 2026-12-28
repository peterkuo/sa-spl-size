# Saudi Post SPL Size & Rate (`sa-spl-size`)

Offline domestic parcel actual vs. volumetric weight (`L × W × H ÷ 5000`) and 15% ZATCA VAT rate estimator for **Saudi Post (SPL)** in **Saudi Arabia (`SA`)**.

## Features

- **Volumetric vs. Actual Weight**: Computes volumetric weight using `L (cm) × W (cm) × H (cm) ÷ 5000`, compares it against actual scale weight, and rounds up to the billing kilogram tier.
- **15% ZATCA VAT Breakdown**: Uses integer halala arithmetic (`1 SAR = 100 halalas`) so `Pre-VAT + 15% VAT === Total` with zero rounding drift.
- **SPL Service Tiers & Limits**: Supports Express (door-to-door, max 30 kg) and Economy (branch, max 50 kg) across Same-City and Inter-City routes, plus optional custom contract rates and SPL domestic size limits (`L + W + H ≤ 300 cm`, longest side `≤ 150 cm`).
- **Bilingual (`ar` / `en`) with RTL**: Full Arabic RTL and English LTR layouts, responsive desktop two-column view, mobile two-tab view, and clean `@media print` A4 output.
- **100% Offline & Private**: Runs locally with zero external CDNs or network uploads; includes installable PWA support and a single-file `offline.html` export.

## Disclaimer

For local reference and estimation only (2025–2026 Saudi Post SPL & ZATCA 15% VAT rules). Output does not constitute official courier pricing, tax, or legal advice. Verify final rates at [splonline.com.sa](https://splonline.com.sa/en/price-calculator/).

## License

MIT License — © 2026 TaiOne
