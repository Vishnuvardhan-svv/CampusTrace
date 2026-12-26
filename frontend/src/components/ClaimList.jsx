import React, { useState } from 'react';

const API_ORIGIN = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')).replace(/\/api\/?$/, '');

export default function ClaimList({ items, myClaims, onClaim }) {
  const [selectedItem, setSelectedItem] = useState(null);
  function submitClaim(event, id) {
    event.preventDefault();
    onClaim(id, new FormData(event.currentTarget));
    setSelectedItem(null);
  }
  return <div className="claim-page">
    <section>
      <div className="section-title"><div><div className="eyebrow">AVAILABLE TO CLAIM</div><h2>Found items</h2></div></div>
      {items.length ? <div className="cards">{items.map(item => (
        <article className="item" key={item._id}>
          <span className="pill found">Found</span><h3>{item.itemName || item.category}</h3>
          <p>{item.description || 'No description provided'}</p>
          <small>⌖ &nbsp;{item.location || 'Location not provided'} · Reported by {item.user?.name || 'Campus member'}</small>
          {selectedItem === item._id ? <form className="claim-form" onSubmit={event => submitClaim(event, item._id)}>
            <label>Describe the item you lost<textarea name="message" rows="3" minLength="3" maxLength="1000" required placeholder="Include identifying details only the owner is likely to know." /></label>
            <label>Photo evidence<input name="evidenceImage" type="file" accept="image/*" required /></label>
            <div className="review-actions"><button className="primary" type="submit">Send claim</button><button className="secondary" type="button" onClick={() => setSelectedItem(null)}>Cancel</button></div>
          </form> : <button className="primary claim-button" onClick={() => setSelectedItem(item._id)}>Submit ownership claim</button>}
        </article>
      ))}</div> : <div className="empty">No open found reports are available to claim right now.</div>}
    </section>
    <section>
      <div className="section-title"><div><div className="eyebrow">CLAIM TRACKING</div><h2>My claims</h2></div></div>
      {myClaims.length ? <div className="cards">{myClaims.map(claim => (
        <article className="item" key={claim._id}>
          <span className={`pill ${claim.status === 'approved' ? 'found' : 'lost'}`}>{claim.status}</span>
          <h3>{claim.foundItem?.itemName || claim.foundItem?.category || 'Found item'}</h3>
          <p><strong>Your item description:</strong> {claim.message}</p>
          {claim.evidenceImage && <a href={claim.evidenceImage.startsWith('data:') ? claim.evidenceImage : `${API_ORIGIN}/uploads/${claim.evidenceImage}`} target="_blank" rel="noreferrer"><img className="claim-evidence" src={claim.evidenceImage.startsWith('data:') ? claim.evidenceImage : `${API_ORIGIN}/uploads/${claim.evidenceImage}`} alt="Your uploaded item evidence" /></a>}
          {claim.status === 'approved' && claim.foundItem?.user && <div className="contact-card"><strong>Claim approved — contact the person who found your item</strong><span>{claim.foundItem.user.name}</span>{claim.foundItem.contactPhone && <a href={`tel:${claim.foundItem.contactPhone}`}>Call {claim.foundItem.contactPhone}</a>}{claim.foundItem.user.email && <a href={`mailto:${claim.foundItem.user.email}`}>{claim.foundItem.user.email}</a>}</div>}
          <small>Submitted {new Date(claim.createdAt).toLocaleDateString()}</small>
        </article>
      ))}</div> : <div className="empty">Claims you submit will appear here with their review status.</div>}
    </section>
  </div>;
}
