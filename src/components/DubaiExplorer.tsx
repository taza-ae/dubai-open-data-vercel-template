'use client';

import { useMemo, useState } from 'react';
import areasData from '@/data/areas.json';
import cityData from '@/data/city.json';
import rppiData from '@/data/rppi.json';

type AreaRow = (typeof areasData)[number];
type SortKey = 'netYield' | 'grossYield' | 'scDrag' | 'priceSqft' | 'rentSqft' | 'sales';
type RppiSegment = 'all' | 'flats' | 'villas';

export default function DubaiExplorer() {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('netYield');
  const [segment, setSegment] = useState<RppiSegment>('all');

  const allSizes = cityData[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? areasData.filter((a) => a.area.toLowerCase().includes(q))
      : [...areasData];
    list.sort((a, b) => b[sortBy] - a[sortBy]);
    return list;
  }, [query, sortBy]);

  const topChart = filtered.slice(0, 12);

  // Build RPPI SVG polyline
  const rppiWidth = 880;
  const rppiHeight = 250;
  const padL = 46;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = rppiWidth - padL - padR;
  const plotH = rppiHeight - padT - padB;
  const vals = rppiData.map((d) => d[segment]);
  const minV = Math.floor(Math.min(...vals) / 10) * 10;
  const maxV = Math.ceil(Math.max(...vals) / 10) * 10;

  const rppiPoints = rppiData
    .map((d, i) => {
      const x = padL + (i / (rppiData.length - 1)) * plotW;
      const y = padT + plotH - ((d[segment] - minV) / (maxV - minV)) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const latestRppi = rppiData[rppiData.length - 1];
  const firstRppi = rppiData[0];
  const rppiGainPct = (((latestRppi[segment] / firstRppi[segment]) - 1) * 100).toFixed(1);

  return (
    <main className="wrap">
      <header>
        <div className="eyebrow">Next.js App Router Open Data Starter · Zero Backend · CC BY 4.0</div>
        <h1>Dubai Open Data &amp; Net Rental Yield Explorer</h1>
        <p className="lead">
          Interactive reference dashboard built on verified Dubai open registries (DLD sales, Ejari leases,
          Mollak service charges, and DDSE quarterly price indices) published by{' '}
          <a href="https://taza.ae/open-data/" target="_blank" rel="noreferrer">
            Taza Open Data
          </a>
          . Deploy on Vercel in one click with zero API keys or external databases.
        </p>
      </header>

      <section className="kpis" aria-label="Citywide headline metrics">
        <div className="kpi">
          <div className="kpi-k">Citywide Net Yield</div>
          <div className="kpi-v" style={{ color: '#0f766e' }}>{allSizes.netYield.toFixed(2)}%</div>
          <div className="kpi-s">Down from {allSizes.grossYield.toFixed(2)}% gross (−{allSizes.scDrag.toFixed(2)} pp drag)</div>
        </div>
        <div className="kpi">
          <div className="kpi-k">Median Service Charge</div>
          <div className="kpi-v">{allSizes.scSqft.toFixed(2)} AED</div>
          <div className="kpi-s">Per sq ft / year ({allSizes.scShareOfRent.toFixed(1)}% of gross rent)</div>
        </div>
        <div className="kpi">
          <div className="kpi-k">Matched Sample (12m)</div>
          <div className="kpi-v">{allSizes.buildings.toLocaleString()} bldgs</div>
          <div className="kpi-s">{allSizes.sales.toLocaleString()} sales · {allSizes.contracts.toLocaleString()} Ejari leases</div>
        </div>
        <div className="kpi">
          <div className="kpi-k">DDSE RPPI ({latestRppi.period})</div>
          <div className="kpi-v">{latestRppi[segment].toFixed(2)}</div>
          <div className="kpi-s">Base 2024 = 100 (+{rppiGainPct}% vs. {firstRppi.period})</div>
        </div>
      </section>

      <section className="panel">
        <div className="toolbar">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Net Yield vs. Service-Charge Drag ({filtered.length} Dubai Communities)
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#475569' }}>
              Teal bar = net rental yield after DLD Mollak service charges; amber extension = service-charge drag.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter community (e.g. Marina, Silicon Oasis)..."
              aria-label="Filter Dubai communities"
            />
            <select
              className="select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort communities"
            >
              <option value="netYield">Sort: Net Yield (High → Low)</option>
              <option value="grossYield">Sort: Gross Yield</option>
              <option value="scDrag">Sort: Service-Charge Drag</option>
              <option value="priceSqft">Sort: Price AED/sq ft</option>
              <option value="rentSqft">Sort: Rent AED/sq ft</option>
              <option value="sales">Sort: Matched Sales</option>
            </select>
          </div>
        </div>

        <svg
          viewBox={`0 0 880 ${Math.max(80, topChart.length * 32 + 24)}`}
          style={{ width: '100%', height: 'auto', display: 'block', marginBottom: 14 }}
          role="img"
          aria-label="Horizontal bar chart of Dubai community net rental yields and service charge drag"
        >
          {topChart.map((row: AreaRow, idx: number) => {
            const y = 10 + idx * 32;
            const maxYield = 9.5;
            const barMaxW = 540;
            const netW = (row.netYield / maxYield) * barMaxW;
            const dragW = (row.scDrag / maxYield) * barMaxW;
            return (
              <g key={row.area} transform={`translate(0, ${y})`}>
                <text x="215" y="16" textAnchor="end" fontSize="12.5" fill="#0f172a">
                  {row.area}
                </text>
                <rect x="225" y="3" width={netW} height="18" rx="3" fill="#0f766e" />
                <rect x={225 + netW} y="3" width={dragW} height="18" rx="2" fill="#f59e0b" />
                <text x={233 + netW + dragW} y="16" fontSize="12" fill="#334155">
                  {row.netYield.toFixed(2)}% net ({row.grossYield.toFixed(2)}% gross)
                </text>
              </g>
            );
          })}
        </svg>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Community</th>
                <th>Net Yield</th>
                <th>Gross Yield</th>
                <th>SC Drag</th>
                <th>SC AED/sqft</th>
                <th>Price AED/sqft</th>
                <th>Rent AED/sqft</th>
                <th>Bldgs / Sales</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.area}>
                  <td>
                    <a href={r.tazaUrl} target="_blank" rel="noreferrer">
                      <strong>{r.area}</strong>
                    </a>
                  </td>
                  <td><span className="pill">{r.netYield.toFixed(2)}%</span></td>
                  <td>{r.grossYield.toFixed(2)}%</td>
                  <td>−{r.scDrag.toFixed(2)} pp</td>
                  <td>{r.scMedian.toFixed(2)}</td>
                  <td>{r.priceSqft.toLocaleString()}</td>
                  <td>{r.rentSqft.toFixed(1)}</td>
                  <td>{r.buildings} / {r.sales.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="toolbar">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Official DDSE Quarterly Residential Property Price Index (2020-Q1 – 2026-Q3)
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#475569' }}>
              Base 2024 = 100 · Source: Dubai Data &amp; Statistics Establishment (DDSE) via{' '}
              <a href="https://github.com/taza-ae/dubai-official-indices" target="_blank" rel="noreferrer">
                dubai-official-indices
              </a>
            </p>
          </div>
          <div className="tabs" role="tablist" aria-label="RPPI segment">
            {(['all', 'flats', 'villas'] as RppiSegment[]).map((seg) => (
              <button
                key={seg}
                type="button"
                className={`tab ${segment === seg ? 'active' : ''}`}
                onClick={() => setSegment(seg)}
              >
                {seg === 'all' ? 'All Residential' : seg === 'flats' ? 'Flats' : 'Villas'}
              </button>
            ))}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${rppiWidth} ${rppiHeight}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Quarterly Dubai RPPI line chart from 2020-Q1 to 2026-Q3"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const v = minV + t * (maxV - minV);
            const y = padT + plotH - t * plotH;
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={rppiWidth - padR} y2={y} stroke="#e2e8f0" />
                <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                  {v.toFixed(0)}
                </text>
              </g>
            );
          })}
          {rppiData.map((d, i) => {
            if (!d.period.endsWith('Q1') && i !== rppiData.length - 1) return null;
            const x = padL + (i / (rppiData.length - 1)) * plotW;
            return (
              <text key={d.period} x={x} y={rppiHeight - 10} textAnchor="middle" fontSize="11" fill="#64748b">
                {d.period}
              </text>
            );
          })}
          <polyline fill="none" stroke="#1d4ed8" strokeWidth="3" points={rppiPoints} />
        </svg>
      </section>

      <section className="panel">
        <h2 style={{ margin: '0 0 10px', fontSize: '1.15rem' }}>Citywide Breakdown by Unit Size</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Segment</th>
                <th>Gross Yield</th>
                <th>Net Yield</th>
                <th>SC Drag</th>
                <th>Price AED/sqft</th>
                <th>Rent AED/sqft</th>
                <th>SC AED/sqft</th>
                <th>Buildings</th>
              </tr>
            </thead>
            <tbody>
              {cityData.map((c) => (
                <tr key={c.scope}>
                  <td style={{ textTransform: 'capitalize', fontWeight: 600 }}>{c.scope}</td>
                  <td>{c.grossYield.toFixed(2)}%</td>
                  <td><strong>{c.netYield.toFixed(2)}%</strong></td>
                  <td>−{c.scDrag.toFixed(2)} pp</td>
                  <td>{c.priceSqft.toLocaleString()}</td>
                  <td>{c.rentSqft.toFixed(1)}</td>
                  <td>{c.scSqft.toFixed(2)}</td>
                  <td>{c.buildings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer>
        Open data compiled under CC BY 4.0 by <a href="https://taza.ae/open-data/">Taza Open Data</a> (
        <a href="https://taza.ae/research/dubai-net-yields-2026/">Net Rental Yields Study</a> ·{' '}
        <a href="https://github.com/taza-ae/dubai-open-data-vercel-template">GitHub Template</a>). Template
        source code licensed under MIT. Contact: <a href="mailto:info@taza.ae">info@taza.ae</a>.
      </footer>
    </main>
  );
}
