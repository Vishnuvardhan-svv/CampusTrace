import React from 'react';
import ItemCard from './ItemCard.jsx';
import ReportForm from './ReportForm.jsx';
import ClaimList from './ClaimList.jsx';
import ReporterClaimReviews from './ReporterClaimReviews.jsx';

export default function Dashboard({ page, user, items, claims, myClaims, reportKind, busy, onPage, onReportType, onReport, onClaim, onResolve }) {
  const title = page === 'received' ? 'Claims on your found items' : page === 'claim' ? 'Found around campus' : `Hey, ${user.split(' ')[0]}.`;
  const subtitle = page === 'received' ? 'Review claims directly with the people who reported the found items.' : page === 'claim' ? 'Check open found reports and tell us what makes the item yours.' : 'Every report brings something one step closer to home.';
  return <main className="content">
    <div className="welcome"><div><div className="eyebrow">YOUR CAMPUS, CONNECTED</div><h1>{title}</h1><p>{subtitle}</p></div></div>
    {page === 'home' && <>
      <div className="actions">
        <button className="action-card" onClick={() => onReportType('Lost')}><span className="action-icon blue">↗</span><strong>Report something lost</strong><small>Tell us what went missing</small></button>
        <button className="action-card" onClick={() => onReportType('Found')}><span className="action-icon sky">⌂</span><strong>Report something found</strong><small>Help someone get it back</small></button>
      </div>
      <div className="section-title"><div><div className="eyebrow">YOUR ACTIVITY</div><h2>Recent reports</h2></div><span>{items.length} reports</span></div>
      <div className="cards">{items.map(item => <ItemCard key={item._id} item={item} />)}{!items.length && <div className="empty">Your reports will show up here. Start by reporting a lost or found item.</div>}</div>
    </>}
    {page === 'report' && <ReportForm busy={busy} initialKind={reportKind} onSubmit={onReport} />}
    {page === 'claim' && <ClaimList items={claims} myClaims={myClaims} onClaim={onClaim} />}
    {page === 'received' && <ReporterClaimReviews claims={claims} onResolve={onResolve} />}
  </main>;
}
