import React from 'react';

export default function ItemCard({ item }) {
  const kind = item.kind || 'Found';
  const date = item.date ? new Date(item.date).toLocaleDateString() : 'Date not provided';
  return (
    <article className="item">
      <span className={`pill ${kind.toLowerCase()}`}>{kind}</span>
      <span className="status">{item.status || 'open'}</span>
      <h3>{item.itemName || item.category}</h3>
      <p>{item.description || 'No description provided'}</p>
      <small>⌖ &nbsp;{item.location || 'Location not provided'} · {date}</small>
    </article>
  );
}
