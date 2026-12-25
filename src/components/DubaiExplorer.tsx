'use client';

import { useMemo, useState } from 'react';
import areasData from '@/data/areas.json';
import cityData from '@/data/city.json';
import rppiData from '@/data/rppi.json';
import wordmark from '@/assets/taza-wordmark.png';

type SortKey = 'netYield' | 'grossYield' | 'scDrag' | 'priceSqft' | 'rentSqft' | 'sales';
type RppiSegment = 'all' | 'flats' | 'villas';

const REPO = 'dubai-open-data-vercel-template';
const SORTS: [SortKey, string][] = [
  ['netYield', 'Yield after the service charge'],
  ['grossYield', 'Yield before the service charge'],
  ['scDrag', 'What the service charge takes'],
  ['priceSqft', 'Price per sq ft'],
  ['rentSqft', 'Rent per sq ft'],
  ['sales', 'Number of sales'],
];
const SEGMENTS: [RppiSegment, string][] = [['all', 'All homes'], ['flats', 'Flats'], ['villas', 'Villas']];
const SIZES: Record<string, string> = { 'all sizes': 'All sizes', studio: 'Studios', '1br': 'One bedroom', '2br': 'Two bedrooms', '3br': 'Three bedrooms' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// One fixed locale, so the server and the browser print the same text.
const int = (n: number) => n.toLocaleString('en-US');
const quarter = (p: string) => `Q${p.slice(-1)} ${p.slice(0, 4)}`;

function periodText(period: string) {
  const end = period.split('/')[1];
  return `12 months to ${Number(end.slice(8))} ${MONTHS[Number(end.slice(5, 7)) - 1]} ${end.slice(0, 4)}`;
}

export default function DubaiExplorer() {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('netYield');
  const [segment, setSegment] = useState<RppiSegment>('all');

  const city = cityData[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? areasData.filter((a) => a.area.toLowerCase().includes(q)) : [...areasData];
    list.sort((a, b) => b[sortBy] - a[sortBy]);
    return list;
  }, [query, sortBy]);

  const maxGross = Math.max(...areasData.map((a) => a.grossYield));

  // Price index chart
  const W = 880;
  const H = 260;
  const padL = 40;
  const padR = 16;
  const padT = 12;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const vals = rppiData.map((d) => d[segment]);
  const minV = Math.floor(Math.min(...vals) / 10) * 10;
  const maxV = Math.ceil(Math.max(...vals) / 10) * 10;
  const x = (i: number) => padL + (i / (rppiData.length - 1)) * plotW;
  const y = (v: number) => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;
  const points = rppiData.map((d, i) => `${x(i).toFixed(1)},${y(d[segment]).toFixed(1)}`).join(' ');
  const first = rppiData[0];
  const last = rppiData[rppiData.length - 1];
  const change = ((last[segment] / first[segment] - 1) * 100).toFixed(1);

  return (
    <>
      <header className="tzbar">
        <div>
          <a href="https://taza.ae/" aria-label="taza.ae, the free map of Dubai homes">
            <img src={wordmark.src} alt="taza.ae" width={156} height={26} />
          </a>
          <a className="l" href="https://taza.ae/open-data/">
            Open data and tools
          </a>
        </div>
      </header>
      <main className="wrap">
        <h1>Dubai rental yields by area and the official price index</h1>
        <p className="lead">
          A Next.js starter with open data about Dubai homes inside it: apartment rental yields in {areasData.length} areas,
          before and after the building service charge, and the official quarterly home price index. The figures are
          read from JSON files in the project. There is no backend and no key to set.
        </p>

        <section className="kpis" aria-label="City figures">
          <div className="kpi c">
            <div className="kpi-k">Yield after the service charge</div>
            <div className="kpi-v">{city.netYield.toFixed(2)}%</div>
            <div className="kpi-s">{city.grossYield.toFixed(2)}% before it, city, all sizes</div>
          </div>
          <div className="kpi b">
            <div className="kpi-k">Service charge</div>
            <div className="kpi-v">AED {city.scSqft.toFixed(2)}</div>
            <div className="kpi-s">per sq ft a year, {city.scShareOfRent.toFixed(1)}% of the rent</div>
          </div>
          <div className="kpi">
            <div className="kpi-k">Buildings counted</div>
            <div className="kpi-v">{int(city.buildings)}</div>
            <div className="kpi-s">
              {int(city.sales)} sales, {int(city.contracts)} rental contracts
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-k">Price index, all homes, {quarter(last.period)}</div>
            <div className="kpi-v">{last.all.toFixed(2)}</div>
            <div className="kpi-s">2024 = 100</div>
          </div>
        </section>

        <section className="panel">
          <div className="toolbar">
            <div>
              <h2>Apartment rental yield by area</h2>
              <p className="muted">
                {periodText(city.period)}. Registered sales and rental contracts in the same finished buildings.
              </p>
            </div>
            <div className="controls">
              <input
                className="input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find an area"
                aria-label="Find an area"
              />
              <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} aria-label="Sort areas by">
                {SORTS.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bars" role="img" aria-label="Yield after the service charge and the part the service charge takes, by area">
            {filtered.map((r) => (
              <div key={r.area} style={{ display: 'contents' }}>
                <span className="name">{r.area}</span>
                <span className="track">
                  <span className="net" style={{ width: `${(r.netYield / maxGross) * 100}%` }} />
                  <span className="drag" style={{ width: `${((r.grossYield - r.netYield) / maxGross) * 100}%` }} />
                </span>
                <span className="val">{r.netYield.toFixed(2)}%</span>
              </div>
            ))}
          </div>
          {filtered.length === 0 && <p className="muted">No area with that name in the table.</p>}
          <div className="legend">
            <span>
              <i /> Yield after the service charge
            </span>
            <span>
              <i className="drag" /> Taken by the service charge
            </span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Area</th>
                  <th>After the charge</th>
                  <th>Before it</th>
                  <th>Charge takes, points</th>
                  <th>Charge, AED per sq ft</th>
                  <th>Price, AED per sq ft</th>
                  <th>Rent, AED per sq ft</th>
                  <th>Buildings</th>
                  <th>Sales</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.area}>
                    <td>
                      <a href={r.tazaUrl}>{r.area}</a>
                    </td>
                    <td>
                      <b>{r.netYield.toFixed(2)}%</b>
                    </td>
                    <td>{r.grossYield.toFixed(2)}%</td>
                    <td>{r.scDrag.toFixed(2)}</td>
                    <td>{r.scMedian.toFixed(2)}</td>
                    <td>{int(r.priceSqft)}</td>
                    <td>{r.rentSqft.toFixed(1)}</td>
                    <td>{int(r.buildings)}</td>
                    <td>{int(r.sales)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="toolbar">
            <div>
              <h2>Official home price index, by quarter</h2>
              <p className="muted">
                Residential Property Price Index, 2024 = 100. {quarter(first.period)} to {quarter(last.period)}: {Number(change) >= 0 ? '+' : ''}
                {change}%.
              </p>
            </div>
            <div className="tabs" role="group" aria-label="Part of the market">
              {SEGMENTS.map(([seg, label]) => (
                <button key={seg} type="button" className={`tab ${segment === seg ? 'active' : ''}`} aria-pressed={segment === seg} onClick={() => setSegment(seg)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Price index by quarter, ${quarter(first.period)} to ${quarter(last.period)}`}>
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const v = minV + t * (maxV - minV);
              return (
                <g key={t}>
                  <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="var(--line)" />
                  <text x={padL - 8} y={y(v) + 4} textAnchor="end">
                    {v.toFixed(0)}
                  </text>
                </g>
              );
            })}
            {rppiData.map((d, i) =>
              d.period.endsWith('Q1') ? (
                <text key={d.period} x={x(i)} y={H - 8} textAnchor="middle">
                  {d.period.slice(0, 4)}
                </text>
              ) : null,
            )}
            <polyline fill="none" stroke="var(--a)" strokeWidth="3" strokeLinejoin="round" points={points} />
          </svg>
        </section>

        <section className="panel">
          <h2 style={{ marginBottom: 10 }}>The city by apartment size</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Apartments</th>
                  <th>Before the charge</th>
                  <th>After it</th>
                  <th>Charge takes, points</th>
                  <th>Price, AED per sq ft</th>
                  <th>Rent, AED per sq ft</th>
                  <th>Charge, AED per sq ft</th>
                  <th>Buildings</th>
                </tr>
              </thead>
              <tbody>
                {cityData.map((c) => (
                  <tr key={c.scope}>
                    <td>{SIZES[c.scope] ?? c.scope}</td>
                    <td>{c.grossYield.toFixed(2)}%</td>
                    <td>
                      <b>{c.netYield.toFixed(2)}%</b>
                    </td>
                    <td>{c.scDrag.toFixed(2)}</td>
                    <td>{int(c.priceSqft)}</td>
                    <td>{c.rentSqft.toFixed(1)}</td>
                    <td>{c.scSqft.toFixed(2)}</td>
                    <td>{int(c.buildings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <p className="muted">
            <b>Sources.</b> Yields: Taza, <a href="https://github.com/taza-ae/dubai-net-rental-yields">dubai-net-rental-yields</a>, from Dubai Land
            Department open data; <a href="https://taza.ae/research/dubai-net-yields-2026/">the study and its method</a>. The yield after the
            service charge deducts that charge only: vacancy, letting fees, repairs and loan interest are not deducted. Price index: Dubai Data and
            Statistics Establishment, open data on the Dubai Data portal, as kept in{' '}
            <a href="https://github.com/taza-ae/dubai-official-indices">dubai-official-indices</a>. The publishers have not reviewed or endorsed
            this page. Code of this starter: <a href={`https://github.com/taza-ae/${REPO}`}>github.com/taza-ae/{REPO}</a>.
          </p>
        </section>

        <footer>
          Made by <a href="https://taza.ae/">Taza</a>, a Dubai company that makes a free map of Dubai homes and publishes open data and tools about
          the city. <a href="https://taza.ae/open-data/">All open data and tools</a>. Source line for reuse:{' '}
          <i>Source: Taza (https://taza.ae), {REPO}</i>.
        </footer>
      </main>
    </>
  );
}
