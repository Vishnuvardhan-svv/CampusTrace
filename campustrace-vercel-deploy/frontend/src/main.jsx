import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Header from './components/Header.jsx';
import AuthForm from './components/AuthForm.jsx';
import LandingPage from './components/LandingPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import './style.css';

const API = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')).replace(/\/$/, '');

async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) };
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function App() {
  const [user, setUser] = useState(() => localStorage.getItem('name'));
  const [page, setPage] = useState('home');
  const [reportKind, setReportKind] = useState('Lost');
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!user) return;
    try {
      const [lost, found] = await Promise.all([api('/lost/my'), api('/found/my')]);
      setItems([...lost.map(x => ({ ...x, kind: 'Lost', date: x.dateLost })), ...found.map(x => ({ ...x, kind: 'Found', date: x.dateFound }))].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) { setNotice(error.message); }
  }
  useEffect(() => { refresh(); }, [user]);

  async function authenticate(event) {
    event.preventDefault(); setBusy(true);
    try {
      const form = Object.fromEntries(new FormData(event.currentTarget));
      if (page === 'register') {
        await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
        setNotice('Account created. Sign in to continue.'); setPage('login');
      } else {
        const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
        localStorage.setItem('token', data.token); localStorage.setItem('name', data.user.name); localStorage.setItem('role', data.user.role);
        setUser(data.user.name); setPage('home'); setNotice('Welcome back.');
      }
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  async function report(event) {
    event.preventDefault(); setBusy(true);
    const reportForm = event.currentTarget;
    const form = new FormData(reportForm); const kind = form.get('kind');
    form.set(kind === 'Lost' ? 'dateLost' : 'dateFound', form.get('date')); form.delete('date'); form.delete('kind');
    try { await api(`/${kind.toLowerCase()}`, { method: 'POST', body: form }); reportForm.reset(); setNotice('Report submitted.'); await refresh(); setPage('home'); }
    catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  async function openClaims() {
    try {
      const [available, mine] = await Promise.all([api('/claims/claimable'), api('/claims/my')]);
      setClaims(available); setMyClaims(mine); setPage('claim');
    }
    catch (error) { setNotice(error.message); }
  }
  async function openReporterClaims() {
    try { setClaims(await api('/claims/reporter/pending')); setPage('received'); }
    catch (error) { setNotice(error.message); }
  }
  function openReport(kind) { setReportKind(kind); setPage('report'); }
  async function makeClaim(id, formData) {
    try {
      await api(`/claims/${id}`, { method: 'POST', body: formData });
      setNotice('Claim submitted. Contact details will be shared if the reporter approves it.');
      await openClaims();
    }
    catch (error) { setNotice(error.message); }
  }
  async function resolve(id, decision) {
    try { await api(`/claims/reporter/${id}`, { method: 'PUT', body: JSON.stringify({ decision }) }); setNotice(`Claim ${decision}.`); await openReporterClaims(); await refresh(); }
    catch (error) { setNotice(error.message); }
  }
  function logout() { localStorage.clear(); setUser(null); setItems([]); setClaims([]); setMyClaims([]); setPage('home'); }

  return <div className="shell">
    <Header user={user} onHome={() => setPage('home')} onLogin={() => setPage('login')} onRegister={() => setPage('register')} onClaims={openClaims} onReporterClaims={openReporterClaims} onLogout={logout} />
    {notice && <button className="notice" onClick={() => setNotice('')}>{notice}　×</button>}
    {!user && ['login', 'register'].includes(page) && <AuthForm page={page} busy={busy} onSubmit={authenticate} onPageChange={setPage} />}
    {!user && !['login', 'register'].includes(page) && <LandingPage onLogin={() => setPage('login')} onRegister={() => setPage('register')} />}
    {user && <Dashboard page={page} user={user} items={items} claims={claims} myClaims={myClaims} reportKind={reportKind} busy={busy} onPage={setPage} onReportType={openReport} onReport={report} onClaim={makeClaim} onResolve={resolve} />}
    <footer>CampusTrace · Lost & Found</footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
