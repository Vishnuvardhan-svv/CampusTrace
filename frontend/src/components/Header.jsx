import React from 'react';

export default function Header({ user, onHome, onLogin, onRegister, onClaims, onReporterClaims, onLogout }) {
  return (
    <header>
      <a className="brand" onClick={onHome}>
        <span className="mark">↗</span> Campus<span>Trace</span>
      </a>
      <nav>
        {user ? <>
          <button onClick={onHome}>My reports</button>
          <button onClick={onClaims}>Claim an item</button>
          <button onClick={onReporterClaims}>Claims on my items</button>
          <span className="nav-avatar" aria-label={`${user} profile`}>{user[0]?.toUpperCase()}</span>
          <button className="quiet" onClick={onLogout}>Sign out</button>
        </> : <>
          <button onClick={onLogin}>Sign in</button>
          <button className="nav-cta" onClick={onRegister}>Create account</button>
        </>}
      </nav>
    </header>
  );
}
