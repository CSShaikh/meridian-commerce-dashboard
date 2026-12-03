import { useEffect, useMemo, useState } from 'react';
import { fetchDashboardData } from './api.js';
import './styles.css';

const money = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency, maximumFractionDigits: 2,
}).format(Number(value) || 0);

function MetricCard({ label, value, hint, icon }) {
  return <article className="metric-card">
    <div className="metric-top"><span>{label}</span><span className="metric-icon" aria-hidden="true">{icon}</span></div>
    <p className="metric-value">{value}</p>
    <p className="metric-hint">{hint}</p>
  </article>;
}

function Sidebar({ open, activeSection, onNavigate }) {
  return <aside id="mobile-navigation" className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Main navigation">
    <a className="brand" href="#overview" onClick={() => onNavigate('overview')} aria-label="Meridian Commerce home">
      <img src={`${import.meta.env.BASE_URL}brand/logo.svg`} alt="" />
      <span><strong>MERIDIAN</strong><small>COMMERCE</small></span>
    </a>
    <nav aria-label="Dashboard sections">
      <a className={`nav-link ${activeSection === 'overview' ? 'active' : ''}`} href="#overview"
        aria-current={activeSection === 'overview' ? 'page' : undefined}
        onClick={() => onNavigate('overview')}><span aria-hidden="true">▦</span> Sales overview</a>
      <a className={`nav-link ${activeSection === 'transactions' ? 'active' : ''}`} href="#transactions"
        aria-current={activeSection === 'transactions' ? 'page' : undefined}
        onClick={() => onNavigate('transactions')}><span aria-hidden="true">≡</span> Transaction logs</a>
    </nav>
    <div className="sidebar-foot"><span className="online-dot" /> Dashboard data connected</div>
  </aside>;
}

function SortButton({ field, sort, onSort, children }) {
  const active = sort.field === field;
  const direction = active ? sort.direction : '';
  return <button className="sort-button" type="button" onClick={() => onSort(field)}
    aria-label={`Sort by ${children} ${active ? (direction === 'asc' ? 'descending' : 'ascending') : 'ascending'}`}
    >
    {children}<span aria-hidden="true">{active ? (direction === 'asc' ? ' ↑' : ' ↓') : ' ↕'}</span>
  </button>;
}

function TransactionTable({ rows, sort, onSort, loading }) {
  if (loading) return <div className="state-panel" role="status"><span className="spinner" /> Loading transactions…</div>;
  if (!rows.length) return <div className="state-panel empty-state"><span className="empty-icon" aria-hidden="true">⌕</span><strong>No transactions found</strong><span>Try another search or clear the filters.</span></div>;
  return <div className="table-scroll" role="region" aria-label="Transaction results" tabIndex="0">
    <table>
      <thead><tr>
        <th scope="col">ID</th><th scope="col" aria-sort={sort.field === "date" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}><SortButton field="date" sort={sort} onSort={onSort}>Date</SortButton></th><th scope="col">Product</th>
        <th scope="col" className="numeric">Quantity</th><th scope="col" className="numeric">Unit price</th>
        <th scope="col" className="numeric" aria-sort={sort.field === "total" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}><SortButton field="total" sort={sort} onSort={onSort}>Total</SortButton></th>
        <th scope="col">Status</th>
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        <th scope="row" className="transaction-id">{row.id}</th>
        <td><time dateTime={row.date}>{new Date(`${row.date}T00:00:00`).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</time></td>
        <td className="product-name">{row.product}</td>
        <td className="numeric">{row.quantity}</td>
        <td className="numeric">{money(row.unitPrice)}</td>
        <td className="numeric total-cell">{money(row.total)}</td>
        <td><span className={`status status-${row.status.toLowerCase()}`}>{row.status}</span></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState({ field: 'date', direction: 'desc' });
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(() => window.location.hash === '#transactions' ? 'transactions' : 'overview');

  async function loadData() {
    setLoading(true); setError('');
    try { setData(await fetchDashboardData()); }
    catch (err) { setError(err.message || 'Unable to load dashboard data.'); setData(null); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadData(); }, []);

  const rows = useMemo(() => {
    const source = data?.transactions ?? [];
    const query = search.trim().toLocaleLowerCase();
    const filtered = source.filter(row =>
      (!query || row.id.toLocaleLowerCase().includes(query) || row.product.toLocaleLowerCase().includes(query)) &&
      (status === 'All' || row.status === status)
    );
    return filtered.sort((a,b) => {
      const result = sort.field === 'total' ? a.total - b.total : a.date.localeCompare(b.date);
      return result * (sort.direction === 'asc' ? 1 : -1);
    });
  }, [data, search, status, sort]);

  function changeSort(field) {
    setSort(current => ({ field, direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc' }));
  }
  function resetFilters() { setSearch(''); setStatus('All'); setSort({ field: 'date', direction: 'desc' }); }

  const summary = data?.summary;
  const currency = summary?.currency || 'INR';
  const dateLabel = 'November 2026';

  return <div className="app-shell" id="overview">
    <Sidebar open={menuOpen} activeSection={activeSection}
      onNavigate={section => { setActiveSection(section); setMenuOpen(false); }} />
    <div className="main-column">
      <header className="mobile-header">
        <a className="mobile-brand" href="#overview">MERIDIAN</a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(v => !v)}>{menuOpen ? 'Close' : 'Menu'}</button>
      </header>
      <main className="main-content">
        <div className="page-heading">
          <div><p className="eyebrow">MERIDIAN COMMERCE / ANALYTICS</p><h1>Sales overview</h1>
            <p className="page-subtitle">{dateLabel} <span aria-hidden="true">•</span> {currency}</p></div>
          <div className="updated-label"><span className="online-dot" /> Live fixture data</div>
        </div>

        {error ? <section className="error-panel" role="alert">
          <div><strong>Dashboard data couldn’t be loaded</strong><p>{error}</p></div>
          <button className="button button-primary" onClick={loadData} type="button">Try again</button>
        </section> : <>
          <section className="metrics-grid" aria-label="Sales summary">
            <MetricCard label="Net sales" value={loading ? '—' : money(summary?.revenue, currency)} hint="Paid transactions only" icon="₹" />
            <MetricCard label="Orders" value={loading ? '—' : (summary?.orders ?? 0).toLocaleString('en-IN')} hint="Across all statuses" icon="▤" />
            <MetricCard label="Paid orders" value={loading ? '—' : (summary?.paidOrders ?? 0).toLocaleString('en-IN')} hint="Successfully completed" icon="✓" />
            <MetricCard label="Avg. paid order" value={loading ? '—' : money(summary?.averageOrderValue, currency)} hint="Average order value" icon="↗" />
          </section>
          <section className="transactions-panel" id="transactions" aria-labelledby="transactions-title">
            <div className="panel-heading"><div><p className="eyebrow">ORDER MANAGEMENT</p><h2 id="transactions-title">Transaction logs</h2>
              <p className="panel-description">Search, filter and sort your sales activity.</p></div>
              <span className="result-count">{loading ? 'Loading…' : `${rows.length} of ${data?.transactions.length ?? 0} records`}</span>
            </div>
            <div className="filters">
              <label className="search-field"><span className="sr-only">Search by transaction ID or product</span>
                <span aria-hidden="true">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by ID or product…" /></label>
              <label className="status-filter"><span className="sr-only">Filter by status</span>
                <select value={status} onChange={e => setStatus(e.target.value)}>
                  <option>All</option><option>Paid</option><option>Pending</option><option>Refunded</option>
                </select></label>
              <button className="button button-reset" type="button" onClick={resetFilters} disabled={!search && status === 'All' && sort.field === 'date' && sort.direction === 'desc'}>Reset</button>
            </div>
            <TransactionTable rows={rows} sort={sort} onSort={changeSort} loading={loading} />
            {!loading && rows.length > 0 && <p className="table-footnote">Showing {rows.length} matching transaction{rows.length === 1 ? '' : 's'}. Summary metrics remain unchanged by table filters.</p>}
          </section>
        </>}
        <footer className="page-footer"><span>© 2026 Meridian Commerce</span><span>Sales analytics workspace</span></footer>
      </main>
    </div>
    <button className={`mobile-nav-backdrop ${menuOpen ? 'visible' : ''}`} type="button"
      aria-label="Close navigation menu" tabIndex={menuOpen ? 0 : -1}
      onClick={() => setMenuOpen(false)} />
  </div>;
}
