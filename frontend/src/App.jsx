import React from 'react'
import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownLeft, ArrowUpRight, Bell, ChevronDown, CircleHelp,
  CreditCard, Download, Eye, EyeOff, LayoutDashboard, LogOut, Plus,
  Search, Settings, ShieldCheck, Sparkles, Wallet, X, Menu, TrendingUp
} from 'lucide-react';

const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n || 0));
const dateLabel = (value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [hidden, setHidden] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [form, setForm] = useState({ merchant: '', category: 'Shopping', amount: '', transaction_type: 'expense' });

  async function loadDashboard() {
    try {
      const response = await fetch('/api/dashboard');
      if (!response.ok) throw new Error('Could not load dashboard');
      setData(await response.json());
      setError('');
    } catch {
      setError('Unable to reach the API. Check that Docker Compose services are running.');
    }
  }
  useEffect(() => { loadDashboard(); }, []);

  const transactions = useMemo(() => (data?.transactions || []).filter(t =>
    `${t.merchant} ${t.category}`.toLowerCase().includes(search.toLowerCase())
  ), [data, search]);

  async function addTransaction(event) {
    event.preventDefault();
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, amount: Number(form.amount) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save transaction');
      setShowModal(false);
      setForm({ merchant: '', category: 'Shopping', amount: '', transaction_type: 'expense' });
      await loadDashboard();
    } catch (err) { alert(err.message); }
  }

  const nav = <><a className="nav-link active"><LayoutDashboard size={18}/> Overview</a><a className="nav-link"><Wallet size={18}/> My accounts</a><a className="nav-link"><Activity size={18}/> Transactions</a><a className="nav-link"><TrendingUp size={18}/> Analytics</a></>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div><span>fin<span className="brand-light">pulse</span></span><button className="close-nav" onClick={() => setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav}</nav>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17}/></div><strong>Make your money work smarter</strong><p>Get a clearer picture of your financial future.</p><button onClick={() => alert('This is a demo feature.')}>Explore insights <span>↗</span></button></div>
        <a className="nav-link"><CircleHelp size={18}/> Help & support</a>
        <a className="nav-link"><Settings size={18}/> Settings</a>
        <div className="profile"><div className="avatar">SR</div><div><strong>Sam Rivera</strong><small>Personal account</small></div><LogOut size={17} className="logout"/></div>
      </div>
    </aside>

    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div>
        <div className="top-actions"><button className="icon-button"><Search size={18}/></button><button className="icon-button notification"><Bell size={18}/><i/></button><div className="top-avatar">SR</div></div>
      </header>

      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR FINANCES AT A GLANCE</div><h1>Good evening, Sam <span>✦</span></h1><p>Here's what's happening with your money today.</p></div><button className="primary-button" onClick={() => setShowModal(true)}><Plus size={18}/> Add transaction</button></section>
        {error && <div className="error-banner">{error}</div>}

        <section className="stats-grid">
          <article className="balance-card"><div className="stat-top"><span>Total balance</span><button className="visibility" onClick={() => setHidden(!hidden)}>{hidden ? <Eye size={17}/> : <EyeOff size={17}/>}</button></div><div className="balance-value">{hidden ? '••••••••' : money(data?.totalBalance)}</div><div className="balance-foot"><span className="positive"><TrendingUp size={14}/> 8.2%</span><span>vs. last month</span><span className="balance-chip"><Wallet size={14}/> Across all accounts</span></div><div className="balance-decoration one"/><div className="balance-decoration two"/></article>
          <article className="stat-card"><div className="stat-top"><span>Monthly income</span><div className="stat-icon income"><ArrowDownLeft size={18}/></div></div><div className="stat-value">{hidden ? '••••••' : money(data?.monthlyIncome)}</div><div className="stat-caption"><span className="positive">↗ 12.5%</span> <span>compared to last month</span></div><div className="mini-bars income-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
          <article className="stat-card"><div className="stat-top"><span>Monthly expenses</span><div className="stat-icon expense"><ArrowUpRight size={18}/></div></div><div className="stat-value">{hidden ? '••••••' : money(data?.monthlyExpenses)}</div><div className="stat-caption"><span className="positive">↓ 4.3%</span> <span>compared to last month</span></div><div className="mini-bars expense-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
        </section>

        <section className="middle-grid">
          <article className="panel accounts-panel"><div className="panel-heading"><div><h2>Your accounts</h2><p>All your money, one place.</p></div><button className="text-button">View all <span>→</span></button></div>
            <div className="account-list">{(data?.accounts || []).map((a, i) => <div className="account-row" key={a.id}><div className={`account-symbol ${i === 0 ? 'symbol-purple' : 'symbol-mint'}`}>{i === 0 ? <CreditCard size={20}/> : <Wallet size={20}/>}</div><div className="account-info"><strong>{a.name}</strong><small>{a.account_type} account ···· {a.last_four}</small></div><div className="account-amount">{hidden ? '••••••' : money(a.balance)}<small>{a.currency}</small></div></div>)}
              {!data && <div className="skeleton"/>}
            </div>
            <div className="accounts-footer"><ShieldCheck size={15}/> Your demo account data is stored locally.</div>
          </article>
          <article className="panel insight-panel"><div className="panel-heading"><div><h2>Spending snapshot</h2><p>Your monthly cash flow.</p></div><span className="period-pill">This month <ChevronDown size={14}/></span></div>
            <div className="chart-legend"><span><i className="legend-income"/> Income</span><span><i className="legend-expense"/> Expenses</span></div>
            <div className="chart"><div className="y-labels"><span>₹1L</span><span>₹75k</span><span>₹50k</span><span>₹25k</span><span>₹0</span></div><div className="chart-body"><div className="grid-lines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 520 170" preserveAspectRatio="none" aria-label="Illustrative monthly cash flow chart"><defs><linearGradient id="incomeFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8b78f6" stopOpacity=".22"/><stop offset="1" stopColor="#8b78f6" stopOpacity="0"/></linearGradient></defs><path d="M0 110 C40 100 48 72 90 82 S150 112 190 70 S250 78 290 48 S350 65 390 34 S460 52 520 15 L520 170 L0 170Z" fill="url(#incomeFill)"/><path d="M0 110 C40 100 48 72 90 82 S150 112 190 70 S250 78 290 48 S350 65 390 34 S460 52 520 15" fill="none" stroke="#8b78f6" strokeWidth="3" vectorEffect="non-scaling-stroke"/><path d="M0 140 C45 135 50 120 90 128 S150 142 190 115 S250 125 290 105 S350 120 390 98 S460 115 520 88" fill="none" stroke="#5ed6b1" strokeWidth="3" vectorEffect="non-scaling-stroke"/></svg><div className="x-labels"><span>01</span><span>05</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span></div></div></div>
            <div className="insight-note"><span className="sparkle-small">✦</span><span><strong>Nice progress!</strong> This chart is a visual demo; live totals above come from your database.</span></div>
          </article>
        </section>

        <section className="panel transactions-panel"><div className="panel-heading transaction-heading"><div><h2>Recent transactions</h2><p>Keep an eye on where your money goes.</p></div><div className="table-actions"><div className="search-box"><Search size={16}/><input placeholder="Search transactions" value={search} onChange={e => setSearch(e.target.value)}/></div><button className="filter-button"><Download size={16}/> Export</button></div></div>
          <div className="table-wrap"><table><thead><tr><th>NAME / MERCHANT</th><th>CATEGORY</th><th>DATE</th><th>STATUS</th><th className="align-right">AMOUNT</th></tr></thead><tbody>{transactions.map(t => <tr key={t.id}><td><div className="merchant-cell"><div className={`merchant-icon ${t.transaction_type === 'income' ? 'merchant-income' : ''}`}>{t.transaction_type === 'income' ? <ArrowDownLeft size={17}/> : <CreditCard size={17}/>}</div><strong>{t.merchant}</strong></div></td><td><span className="category-tag">{t.category}</span></td><td className="date-cell">{dateLabel(t.transaction_date)}</td><td><span className="status"><i/> {t.status}</span></td><td className={`amount-cell align-right ${t.transaction_type === 'income' ? 'amount-income' : ''}`}>{t.transaction_type === 'income' ? '+' : '−'}{money(t.amount)}</td></tr>)}
            {!transactions.length && <tr><td colSpan="5" className="empty-state">No matching transactions yet.</td></tr>}
          </tbody></table></div>
          <div className="table-footer"><span>Showing {transactions.length} of {data?.transactions?.length || 0} recent transactions</span><button className="text-button">See all transactions <span>→</span></button></div>
        </section>
        <footer className="footer"><span>© 2025 FinPulse. Demo experience.</span><span>Built for clarity <span className="footer-heart">♥</span></span></footer>
      </div>
    </main>

    {showModal && <div className="modal-backdrop" onClick={() => setShowModal(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h2>Add a transaction</h2><p>Record a demo income or expense.</p></div><button className="icon-button" onClick={() => setShowModal(false)}><X/></button></div><form onSubmit={addTransaction}><label>Transaction type<select value={form.transaction_type} onChange={e => setForm({...form, transaction_type: e.target.value})}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Merchant / description<input required maxLength="80" placeholder="e.g. Grocery store" value={form.merchant} onChange={e => setForm({...form, merchant: e.target.value})}/></label><label>Category<select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{['Shopping','Food & Drink','Transport','Utilities','Subscriptions','Income','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Amount (INR)<input required type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}/></label><button className="primary-button modal-submit" type="submit"><Plus size={17}/> Save transaction</button></form></div></div>}
  </div>;
}

export default App;
