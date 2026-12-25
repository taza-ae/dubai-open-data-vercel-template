// Refresh src/data/*.json from the open tables they come from. Node 18 or later, no packages.
//   node scripts/update-data.mjs           rewrite the three files
//   node scripts/update-data.mjs --check   exit 1 if the files in the project differ from the sources
import { readFileSync, writeFileSync } from 'node:fs';

const RAW = 'https://raw.githubusercontent.com/taza-ae';
const YIELDS = `${RAW}/dubai-net-rental-yields/main/data`;
const INDICES = `${RAW}/dubai-official-indices/main/data/indices_long.csv`;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.replace(/^\uFEFF/, ''));
  return rows.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

async function table(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return parseCsv(await res.text());
}

const n = (v) => Number(v);

const areas = (await table(`${YIELDS}/areas.csv`)).map((r) => ({
  area: r.area,
  rankNet: n(r.rank_net),
  rankGross: n(r.rank_gross),
  grossYield: n(r.gross_yield_pct),
  netYield: n(r.net_yield_pct),
  scDrag: n(r.service_charge_drag_points),
  scShareOfRent: n(r.service_charge_share_of_rent_pct),
  scMedian: n(r.service_charge_median_aed_sqft),
  priceSqft: n(r.price_aed_sqft),
  rentSqft: n(r.rent_aed_sqft),
  buildings: n(r.buildings),
  sales: n(r.sales),
  contracts: n(r.rental_contracts),
  tazaUrl: r.taza_url,
}));

const city = (await table(`${YIELDS}/city.csv`)).map((r) => ({
  scope: r.scope,
  grossYield: n(r.gross_yield_pct),
  netYield: n(r.net_yield_pct),
  scDrag: n(r.service_charge_drag_points),
  scShareOfRent: n(r.service_charge_share_of_rent_pct),
  priceSqft: n(r.price_aed_sqft),
  rentSqft: n(r.rent_aed_sqft),
  scSqft: n(r.service_charge_aed_sqft),
  buildings: n(r.buildings),
  sales: n(r.sales),
  contracts: n(r.rental_contracts),
  period: r.period,
}));

const SERIES = { ddse_rppi_all_q: 'all', ddse_rppi_flats_q: 'flats', ddse_rppi_villas_q: 'villas' };
const byQuarter = new Map();
for (const r of await table(INDICES)) {
  const key = SERIES[r.series_id];
  if (!key) continue;
  if (!byQuarter.has(r.period)) byQuarter.set(r.period, { period: r.period });
  byQuarter.get(r.period)[key] = n(r.value);
}
const rppi = [...byQuarter.values()]
  .filter((q) => 'all' in q && 'flats' in q && 'villas' in q)
  .sort((a, b) => a.period.localeCompare(b.period))
  .map((q) => ({ period: q.period, all: q.all, flats: q.flats, villas: q.villas }));

let different = 0;
for (const [name, rows] of Object.entries({ areas, city, rppi })) {
  const path = new URL(`../src/data/${name}.json`, import.meta.url);
  if (process.argv.includes('--check')) {
    const same = JSON.stringify(JSON.parse(readFileSync(path, 'utf8'))) === JSON.stringify(rows);
    console.log(`${same ? 'same     ' : 'DIFFERENT'} src/data/${name}.json (${rows.length} rows)`);
    if (!same) different++;
  } else {
    writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`);
    console.log(`wrote src/data/${name}.json (${rows.length} rows)`);
  }
}
process.exit(different ? 1 : 0);
