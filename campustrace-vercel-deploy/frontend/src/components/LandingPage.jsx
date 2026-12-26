import React from 'react';

export default function LandingPage({ onLogin, onRegister }) {
  return (
    <main className="hero">
      <div className="eyebrow">LOST SOMETHING? FOUND SOMETHING?</div>
      <h1>Small things find<br /><i>their way home.</i></h1>
      <p>A calmer, trusted way for your campus to reconnect people with the things they care about.</p>
      <div className="hero-actions">
        <button className="primary" onClick={onRegister}>Get started <span>↗</span></button>
        <button className="secondary" onClick={onLogin}>I already have an account</button>
      </div>
      <div className="hero-foot"><span>✳ &nbsp;Report it</span><span>↝ &nbsp;We help match it</span><span>⌂ &nbsp;Bring it home</span></div>
    </main>
  );
}
