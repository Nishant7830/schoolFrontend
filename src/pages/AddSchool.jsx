import { useState } from 'react';
import { api } from '../api';

const emptyForm = {
  name: '', email: '', phone: '', address: '', current_session: '',
  admin_name: '', admin_email: '', admin_password: '',
};

export default function AddSchool({ onCancel, onDone }) {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    // khali fields bhejna zaroori nahi
    const body = {};
    Object.keys(form).forEach((key) => {
      if (form[key].trim() !== '') body[key] = form[key].trim();
    });

    setLoading(true);
    try {
      const data = await api('/schools', 'POST', body);
      setMessage('School "' + data.school.name + '" ban gaya' + (data.admin ? ' (admin: ' + data.admin.email + ')' : ''));
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Add a new school</h1>
          <p>The school and its first admin are created together.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card card-pad">
          <div className="step"><div className="step-no">1</div><h2 className="card-title">School details</h2></div>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="name">School name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="email">School email</label>
              <input id="email" name="email" value={form.email} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="address">Address</label>
              <input id="address" name="address" value={form.address} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="current_session">Session</label>
              <input id="current_session" name="current_session" value={form.current_session} onChange={handleChange} placeholder="2026-27" />
            </div>
          </div>
        </section>

        <section className="card card-pad">
          <div className="step"><div className="step-no">2</div>
            <div>
              <h2 className="card-title">School admin account</h2>
              <p className="card-sub" style={{ marginTop: 2 }}>This person signs in first and adds the school's teachers.</p>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="admin_name">Admin name</label>
              <input id="admin_name" name="admin_name" value={form.admin_name} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="admin_email">Admin email</label>
              <input id="admin_email" name="admin_email" type="email" value={form.admin_email} onChange={handleChange} />
            </div>
            <div className="field full">
              <label htmlFor="admin_password">Temporary password</label>
              <input id="admin_password" name="admin_password" type="password" value={form.admin_password} onChange={handleChange} />
              <span className="hint">Share it with the admin. Minimum 6 characters.</span>
            </div>
          </div>
        </section>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        <div className="form-actions">
          <button type="button" className="btn secondary" onClick={message ? onDone : onCancel}>{message ? 'See all schools' : 'Cancel'}</button>
          <button className="btn" disabled={loading}>{loading ? 'Please wait...' : 'Create school'}</button>
        </div>
      </form>
    </>
  );
}
