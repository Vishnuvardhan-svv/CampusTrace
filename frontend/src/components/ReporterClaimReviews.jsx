import React from 'react';

const API_ORIGIN = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')).replace(/\/api\/?$/, '');

export default function ReporterClaimReviews({ claims, onResolve }) {
  if (!claims.length) return <div className="empty">No one has claimed your found reports yet.</div>;
  return <div className="cards">{claims.map(claim => (
    <article className="item" key={claim._id}>
      <span className="pill found">Ownership claim · Awaiting your decision</span>
      <h3>{claim.foundItem?.itemName || claim.foundItem?.category || 'Found item'}</h3>
      <p><strong>Claimant's item description:</strong><br />{claim.message}</p>
      <div className="claimant-details"><strong>Claim submitted by</strong><span>{claim.claimant?.name}</span><a href={`mailto:${claim.claimant?.email}`}>{claim.claimant?.email}</a></div>
      {claim.evidenceImage && <a href={claim.evidenceImage.startsWith('data:') ? claim.evidenceImage : `${API_ORIGIN}/uploads/${claim.evidenceImage}`} target="_blank" rel="noreferrer"><img className="claim-evidence" src={claim.evidenceImage.startsWith('data:') ? claim.evidenceImage : `${API_ORIGIN}/uploads/${claim.evidenceImage}`} alt="Photo evidence uploaded with this ownership claim; open image in a new tab" /></a>}
      <div className="review-actions">
        <button className="primary" onClick={() => onResolve(claim._id, 'approved')}>Approve claim</button>
        <button className="secondary" onClick={() => onResolve(claim._id, 'rejected')}>Decline claim</button>
      </div>
    </article>
  ))}</div>;
}
