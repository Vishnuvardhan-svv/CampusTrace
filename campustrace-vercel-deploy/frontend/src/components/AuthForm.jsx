import React from 'react';

export default function AuthForm({ page, busy, onSubmit, onPageChange }) {
  const isLogin = page === 'login';
  return (
    <main className="auth">
      <div className="eyebrow">CAMPUS COMMUNITY</div>
      <h1>{isLogin ? 'Good to see you.' : 'Join CampusTrace.'}</h1>
      <p>Make it easier for the things we lose to find their way home.</p>
      <form onSubmit={onSubmit}>
        {!isLogin && <>
          <label>Your name<input name="name" required autoComplete="name" /></label>
          <label>Student ID<input name="prn" required /></label>
        </>}
        <label>Campus email<input type="email" name="email" required autoComplete="email" /></label>
        <label>Password<input type="password" name="password" minLength="8" required autoComplete={isLogin ? 'current-password' : 'new-password'} /></label>
        <button className="primary" disabled={busy}>{busy ? 'Working…' : isLogin ? 'Sign in' : 'Create account'}</button>
      </form>
      <small>{isLogin ? 'New here? ' : 'Already registered? '}<a onClick={() => onPageChange(isLogin ? 'register' : 'login')}>{isLogin ? 'Create an account' : 'Sign in'}</a></small>
    </main>
  );
}
