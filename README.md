# Dubai Open Data & Net Yield Explorer — Next.js App Router Template

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ftaza-ae%2Fdubai-open-data-vercel-template)

Live static demo: **https://taza-ae.github.io/dubai-open-data-vercel-template/**
Open data portal: **https://taza.ae/open-data/**
Full methodology & study: **https://taza.ae/research/dubai-net-yields-2026/**

![Dubai Net Rental Yields & EIBOR Model Preview](./public/cover.png)

## What Is Included

A clean, zero-backend **Next.js 15 App Router + TypeScript** template pre-loaded with verified open datasets from [Taza Open Data](https://taza.ae/open-data/):

- **26 Dubai Residential Communities** (`src/data/areas.json` from `taza-ae/dubai-net-rental-yields`): gross yield, net yield after DLD Mollak service charges, service-charge drag, median price/rent per sq ft, and matched DLD/Ejari volumes (`659` buildings, `15,327` sales, `59,819` rental contracts).
- **Citywide Unit-Size Benchmarks** (`src/data/city.json`): all sizes (`7.05%` gross → `5.85%` net), studio, 1BR, 2BR, and 3BR breakdowns.
- **Official DDSE Quarterly RPPI** (`src/data/rppi.json` from `taza-ae/dubai-official-indices`): 27 quarters (`2020-Q1` to `2026-Q3`, base `2024 = 100`) across General, Flats, and Villas.
- **Zero environment variables, zero API keys, zero external runtime dependencies.**

## Quick Start

```bash
npm install
npm run dev
```

Build for production (standard Next.js App Router / Vercel):

```bash
npm run build
```

Export static site (GitHub Pages / static hosts):

```bash
npm run build:pages
```

## License & Attribution

- Code: MIT License
- Embedded datasets: CC BY 4.0 — **Taza** (`info@taza.ae`, https://taza.ae/open-data/)
