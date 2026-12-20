import { useState } from 'react';
import { api } from '../api';

const check = <path d="M5 12l5 5 9-10" />;

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <div className="login-panel">
        <div className="brand">
          <div className="brand-logo">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
            </svg>
          </div>
          School Manager
        </div>

        <div>
          <h2>One software.<br />Every school.</h2>
          <p>Run many schools from one place. Each school gets its own admin, its own teachers and its own data.</p>
          <ul className="login-points">
            {['Add new schools in one step', 'School admins manage their own teachers', 'Classes, students, attendance and fees are coming'].map((t) => (
              <li key={t}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{check}</svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="login-foot">Super admin, school admin and teachers all sign in here.</div>
      </div>

      <div className="login-form-side">
        <div className="login-box">
          <div>
            <h1>Sign in</h1>
            <p className="sub">Use the email and password your school admin gave you.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {error && <div className="alert error">{error}</div>}

            <button className="btn block" disabled={loading}>{loading ? 'Please wait...' : 'Sign in'}</button>
          </form>

          <p className="login-note">Forgot your password? Ask your school admin to reset it.</p>
        </div>
      </div>
    </div>
  );
}
