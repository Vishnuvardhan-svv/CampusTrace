import React, { useState } from 'react';

export default function ReportForm({ busy, initialKind, onSubmit }) {
  const [kind, setKind] = useState(initialKind);
  return (
    <section className="panel">
      <h2>Make a report</h2>
      <p>Include clear details so people can recognize the item.</p>
      <form className="report-form" onSubmit={onSubmit}>
        <label>Report type<select name="kind" value={kind} onChange={event => setKind(event.target.value)}><option>Lost</option><option>Found</option></select></label>
        <label>Item name<input name="itemName" required placeholder="e.g. Blue water bottle" /></label>
        <label>Category<input name="category" required placeholder="Electronics, clothing…" /></label>
        {kind === 'Lost' && <label>Location<input name="location" required placeholder="Where did you lose it?" /></label>}
        {kind === 'Found' && <label>Contact number<input name="contactPhone" type="tel" inputMode="tel" autoComplete="tel" required pattern="[+0-9() -]{8,20}" placeholder="Number the owner can call" /></label>}
        <label>Date<input name="date" type="date" required /></label>
        {kind === 'Lost' && <>
          <label>Identifying details<input name="keywords" placeholder="Color, brand, marks or other details" /></label>
          <label className="wide">Describe the item<textarea name="description" rows="4" required placeholder="Describe details that can help you recognize your item." /></label>
          <label className="wide">Photo of your lost item<input name="image" type="file" accept="image/*" /></label>
        </>}
        {kind === 'Found' && <p className="wide form-hint">For privacy, a found report only includes basic item and pickup details. The owner can describe and provide proof of the item when submitting a claim.</p>}
        <button className="primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit report'}</button>
      </form>
    </section>
  );
}
