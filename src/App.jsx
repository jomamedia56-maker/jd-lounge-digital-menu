
import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Search, Plus,
  Edit3, Trash2, LogOut, Snowflake, Gift, Star
} from 'lucide-react';

const LOGO = 'https://ik.imagekit.io/74xswq0gzg/slazzer_editor_1000507482.png';
const ICON = 'https://ik.imagekit.io/74xswq0gzg/slazzer_editor_1000507652.png';

const CATEGORIES = [
  'Bitters & Herbal Drinks', 'Spirits', 'Wines', 'Shisha',
  'Mocktails', 'Cocktails', 'Foods', 'Smoothies',
  'Energy Drinks', 'Soft Drinks', 'Beer', 'Small Chops',
  'Water', 'Champagne', 'Juices'
];

const money = n => n == null ? '—' : '₦' + Number(n).toLocaleString('en-NG');

const api = async (path, opts = {}) => {
  const r = await fetch('/api' + path, {
    credentials: 'include',
    ...opts
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
};

function FestiveEffects() {
  return <>
    <div className="christmas-lights" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) =>
        <i key={i} style={{ '--i': i }} />
      )}
    </div>

    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) =>
        <i key={i} style={{ '--i': i }} />
      )}
    </div>

    <div className="festive-corner festive-left">❄</div>
    <div className="festive-corner festive-right">✦</div>
  </>;
}

function Marquee({ children }) {
  return (
    <div className="festive-marquee">
      <div className="festive-marquee-track">
        {Array.from({ length: 4 }, (_, i) =>
          <span key={i}>{children} <b>✦</b></span>
        )}
      </div>
    </div>
  );
}

const initialForm = {
  name: '',
  category: CATEGORIES[0],
  outdoor: '',
  vip: '',
  image: '',
  description: '',
  available: true
};

function App() {
  const [page, setPage] = useState('welcome');
  const [lounge, setLounge] = useState('outdoor');
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    loadProducts();

    // Private dashboard access through /admin
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      setPage('login');
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  async function loadProducts() {
    try {
      const d = await api('/products');
      setProducts(d.products || []);
    } catch {
      setToast('Unable to load menu items. Please refresh.');
    }
  }

  const visible = useMemo(() => products.filter(p =>
    (category === 'All' || p.category === category) &&
    (!query || p.name.toLowerCase().includes(query.toLowerCase())) &&
    (lounge === 'outdoor' ? p.outdoor != null : p.vip != null) &&
    p.available
  ), [products, category, query, lounge]);

  async function login(e) {
    e.preventDefault();
    setLoading(true);

    try {
      await api('/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      setAdmin(true);
      setPage('admin');
      setToast('Welcome to the management dashboard.');
    } catch (err) {
      setToast(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      outdoor: form.outdoor === '' ? null : Number(form.outdoor),
      vip: form.vip === '' ? null : Number(form.vip)
    };

    try {
      await api('/admin/products' + (editing ? '/' + editing : ''), {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      await loadProducts();
      setEditing(null);
      setForm(initialForm);
      setToast('Product saved successfully.');
    } catch (err) {
      setToast(err.message);
    } finally {
      setLoading(false);
    }
  }

  function edit(p) {
    setEditing(p.id);

    setForm({
      name: p.name,
      category: p.category,
      outdoor: p.outdoor ?? '',
      vip: p.vip ?? '',
      image: p.image || '',
      description: p.description || '',
      available: !!p.available
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove(id) {
    if (!confirm('Delete this product?')) return;

    try {
      await api('/admin/products/' + id, { method: 'DELETE' });
      await loadProducts();
      setToast('Product deleted.');
    } catch (err) {
      setToast(err.message);
    }
  }

  async function logout() {
    try {
      await api('/admin/logout', { method: 'POST' });
    } catch {}

    setAdmin(false);
    setPage('welcome');
    setToast('Signed out.');
  }

  return (
    <div className="app">
      <FestiveEffects />

      <div className="ambient a1" />
      <div className="ambient a2" />

      <header className="topbar">
        <button
          className="brand"
          onClick={() => setPage('welcome')}
          aria-label="JD Lounge home"
        >
          <img src={ICON} alt="JD Lounge emblem" />
          <span className="brand-wordmark">
            <strong>JD</strong>
            <b>LOUNGE</b>
          </span>
        </button>
      </header>

      <AnimatePresence mode="wait">

        {page === 'welcome' && (
          <motion.main
            className="welcome"
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Marquee>
              MERRY CHRISTMAS · HAPPY NEW YEAR · WELCOME TO JD LOUNGE
            </Marquee>

            <div className="christmas-decor">
              <span>🎄</span>
              <span>✦</span>
              <span>❄</span>
              <span>🎁</span>
            </div>

            <motion.div
              className="hero-brand"
              initial={{ y: 25, opacity: 0, scale: .9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: .9 }}
            >
              <div className="logo-halo">
                <img className="hero-logo" src={LOGO} alt="JD Lounge logo" />
              </div>
              <div className="eyebrow">THE NIGHT IS YOURS</div>
            </motion.div>

            <motion.div
              className="welcome-title"
              initial={{ y: 35, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: .25, duration: .8 }}
            >
              <div className="welcome-pretitle">
                YOUR DESTINATION FOR THE PERFECT NIGHT
              </div>

              <h1>
                <span>WELCOME TO</span>
                <em>JD LOUNGE</em>
              </h1>

              <div className="welcome-sticker">
                <Star size={13} />
                GOOD VIBES · GREAT TASTE · GREAT COMPANY
                <Star size={13} />
              </div>
            </motion.div>

            <motion.div
              className="christmas-message"
              initial={{ scale: .7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: .8, type: 'spring', stiffness: 150 }}
            >
              <Gift size={23} />
              <div>
                <strong>SEASON'S GREETINGS!</strong>
                <p>
                  We wish you a Merry Christmas and a Happy New Year in advance!
                </p>
              </div>
              <Snowflake size={23} />
            </motion.div>

            <motion.p
              className="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              Step in, settle down and let the good times begin.
            </motion.p>

            <motion.button
              className="gold-btn welcome-cta"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: .96 }}
              onClick={() => setPage('choose')}
            >
              EXPLORE OUR MENU <ArrowRight size={18} />
            </motion.button>

            <div className="welcome-bottom">
              <span>GOOD MUSIC</span>
              <i />
              <span>GREAT COMPANY</span>
              <i />
              <span>UNFORGETTABLE NIGHTS</span>
            </div>

            <div className="welcome-stage">
              <div className="stage-light left" />
              <div className="stage-light right" />
              <div className="stage-disc">✧</div>
              <div className="stage-dancer left-dancer">♬</div>
              <div className="stage-dancer right-dancer">♪</div>
              <div className="stage-bar">
                <b>JD</b><i /><i /><i /><em />
              </div>
            </div>
          </motion.main>
        )}

        {page === 'choose' && (
          <motion.main
            className="choose page-wrap"
            key="choose"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <button className="back" onClick={() => setPage('welcome')}>
              <ArrowLeft size={16} /> BACK
            </button>

            <Marquee>
              CHOOSE YOUR EXPERIENCE · JD LOUNGE · MAKE TONIGHT MEMORABLE
            </Marquee>

            <div className="section-kicker">YOUR SPACE. YOUR EXPERIENCE.</div>
            <h1>CHOOSE YOUR <em>LOUNGE</em></h1>
            <p className="muted">Select where you're settling in tonight.</p>

            <div className="lounge-grid">
              <motion.button
                whileHover={{ y: -8, scale: 1.015 }}
                className="lounge-card outdoor"
                onClick={() => {
                  setLounge('outdoor');
                  setCategory('All');
                  setQuery('');
                  setPage('menu');
                }}
              >
                <span className="card-number">01 / EXPERIENCE</span>
                <div className="card-icon">✦</div>
                <h2>OUTDOOR<br /><em>LOUNGE</em></h2>
                <span className="card-cta">
                  EXPLORE MENU <ArrowRight size={16} />
                </span>
              </motion.button>

              <motion.button
                whileHover={{ y: -8, scale: 1.015 }}
                className="lounge-card vip"
                onClick={() => {
                  setLounge('vip');
                  setCategory('All');
                  setQuery('');
                  setPage('menu');
                }}
              >
                <span className="card-number">02 / EXPERIENCE</span>
                <div className="card-icon">♛</div>
                <h2>VIP<br /><em>LOUNGE</em></h2>
                <span className="card-cta">
                  EXPLORE MENU <ArrowRight size={16} />
                </span>
              </motion.button>
            </div>
          </motion.main>
        )}

        {page === 'menu' && (
          <motion.main
            className="menu-page page-wrap"
            key="menu"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <button className="back" onClick={() => setPage('choose')}>
              <ArrowLeft size={16} /> CHANGE LOUNGE
            </button>

            <Marquee>
              MERRY CHRISTMAS · HAPPY NEW YEAR · JD LOUNGE WELCOMES YOU
            </Marquee>

            <div className="menu-heading">
              <div>
                <div className="section-kicker">JD LOUNGE / DIGITAL MENU</div>
                <h1>
                  {lounge === 'vip' ? 'VIP' : 'OUTDOOR'} <em>LOUNGE</em>
                </h1>
                <p className="muted">Take your time. Find your favourite.</p>
              </div>
              <img src={ICON} alt="JD Lounge" />
            </div>

            <motion.div
              className="menu-festive-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Snowflake size={21} />
              <div>
                <small>THE FESTIVE SEASON IS HERE</small>
                <strong>
                  {lounge === 'vip'
                    ? 'A LITTLE MORE EXCLUSIVE.'
                    : 'GOOD TIMES, OPEN AIR.'}
                </strong>
              </div>
              <span>{lounge === 'vip' ? 'VIP EDITION' : 'OUTDOOR EDITION'}</span>
            </motion.div>

            <div className="search-wrap">
              <Search size={17} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search the menu..."
              />
            </div>

            <div className="category-row">
              {['All', ...CATEGORIES].map(c => (
                <motion.button
                  key={c}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: .95 }}
                  className={category === c ? 'active' : ''}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </motion.button>
              ))}
            </div>

            <div className="product-grid">
              {visible.map((p, i) => (
                <motion.article
                  className="product-card"
                  key={p.id}
                  initial={{ opacity: 0, y: 18, scale: .97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: Math.min(i * .035, .35) }}
                  whileHover={{ y: -6 }}
                >
                  <div className="product-photo">
                    {p.image ? (
                      <img src={p.image} loading="lazy" alt={p.name} />
                    ) : (
                      <div className="photo-placeholder">
                        <img src={ICON} alt="" />
                        <span>JD LOUNGE</span>
                      </div>
                    )}
                  </div>

                  <div className="product-info">
                    <small>{p.category}</small>
                    <h3>{p.name}</h3>
                    {p.description && <p>{p.description}</p>}
                    <div className="price-line">
                      <span>{money(lounge === 'vip' ? p.vip : p.outdoor)}</span>
                      <i>PER ITEM</i>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>

            {visible.length === 0 && (
              <motion.div
                className="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="empty-star">✧</div>
                <h3>MORE OPTIONS COMING SOON</h3>
                <p>We're refreshing this section. Check back shortly.</p>
              </motion.div>
            )}

            <div className="menu-bottom">
              PLEASE ENJOY YOUR TIME AT <b>JD LOUNGE</b>
            </div>

            <div className="menu-greeting">
              🎄 MERRY CHRISTMAS & HAPPY NEW YEAR IN ADVANCE! 🎄
            </div>
          </motion.main>
        )}

        {page === 'login' && (
          <motion.main
            className="login-page"
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <form className="login-card" onSubmit={login}>
              <img src={ICON} alt="JD Lounge" />
              <div className="section-kicker">RESTRICTED ACCESS</div>
              <h2>ADMIN <em>LOGIN</em></h2>
              <p className="muted">Sign in to manage the JD Lounge menu.</p>

              <label>
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Admin email"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </label>

              <button className="gold-btn full" disabled={loading}>
                {loading ? 'SIGNING IN...' : 'SIGN IN'}
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                className="back centered"
                onClick={() => setPage('welcome')}
              >
                <ArrowLeft size={15} /> BACK TO MENU
              </button>
            </form>
          </motion.main>
        )}

        {page === 'admin' && admin && (
          <motion.main
            className="admin-page page-wrap"
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="admin-head">
              <div>
                <div className="section-kicker">JD LOUNGE / CONTROL ROOM</div>
                <h1>MENU <em>MANAGEMENT</em></h1>
                <p className="muted">
                  Update products, prices and availability.
                </p>
              </div>

              <button className="logout" onClick={logout}>
                <LogOut size={15} /> LOG OUT
              </button>
            </div>

            <form className="product-form" onSubmit={save}>
              <div className="form-title">
                <h3>{editing ? 'EDIT PRODUCT' : 'ADD A PRODUCT'}</h3>

                {editing && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      setEditing(null);
                      setForm(initialForm);
                    }}
                  >
                    CANCEL EDIT
                  </button>
                )}
              </div>

              <div className="form-grid">
                <label>
                  Product name
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Classic Mojito"
                  />
                </label>

                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </label>

                <label>
                  Outdoor price (₦)
                  <input
                    type="number"
                    min="0"
                    value={form.outdoor}
                    onChange={e => setForm({ ...form, outdoor: e.target.value })}
                    placeholder="Leave blank if unavailable"
                  />
                </label>

                <label>
                  VIP price (₦)
                  <input
                    type="number"
                    min="0"
                    value={form.vip}
                    onChange={e => setForm({ ...form, vip: e.target.value })}
                    placeholder="Leave blank if unavailable"
                  />
                </label>

                <label className="wide">
                  Product image URL
                  <input
                    value={form.image}
                    onChange={e => setForm({ ...form, image: e.target.value })}
                    placeholder="Paste an ImageKit or image URL"
                  />
                </label>

                <label className="wide">
                  Short description
                  <textarea
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Optional description"
                  />
                </label>
              </div>

              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={e => setForm({ ...form, available: e.target.checked })}
                />
                Available for customers
              </label>

              <button className="gold-btn" disabled={loading}>
                {loading ? 'SAVING...' : editing ? 'SAVE CHANGES' : 'ADD PRODUCT'}
                <Plus size={16} />
              </button>
            </form>

            <div className="admin-list-head">
              <h3>MENU ITEMS <span>{products.length}</span></h3>
              <button className="refresh" onClick={loadProducts}>REFRESH</button>
            </div>

            <div className="admin-table">
              {products.map(p => (
                <div className="admin-row" key={p.id}>
                  <div className="admin-thumb">
                    {p.image
                      ? <img src={p.image} alt="" />
                      : <img src={ICON} alt="" />}
                  </div>

                  <div className="admin-product">
                    <b>{p.name}</b>
                    <small>
                      {p.category} · {p.available ? 'Available' : 'Unavailable'}
                    </small>
                  </div>

                  <div className="admin-prices">
                    <span>OUT {money(p.outdoor)}</span>
                    <span>VIP {money(p.vip)}</span>
                  </div>

                  <button
                    className="icon-btn"
                    onClick={() => edit(p)}
                    title="Edit"
                  >
                    <Edit3 size={16} />
                  </button>

                  <button
                    className="icon-btn danger"
                    onClick={() => remove(p.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {toast && <div className="toast">{toast}</div>}

      <footer className="site-footer">
        © {new Date().getFullYear()} JD LOUNGE
        <span>✦</span> GOOD TIMES LIVE HERE
        <span>✦</span> DEVELOPED BY JOMA’S MEDIA
      </footer>
    </div>
  );
}

export default App;
