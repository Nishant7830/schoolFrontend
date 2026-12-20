import { useEffect, useState } from 'react';
import { api } from '../api';
import { initials } from '../helpers';

const emptyForm = { name: '', address: '', phone: '', email: '', current_session: '' };

export default function MySchool({ user }) {
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(emptyForm);
  const [active, setActive] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const canEdit = user.role === 'admin';

  useEffect(() => {
    if (user.role === 'super_admin') return;
    api('/school')
      .then((data) => {
        const values = {
          name: data.name || '',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          current_session: data.current_session || '',
        };
        setForm(values);
        setSaved(values);
        setActive(data.is_active);
      })
      .catch((err) => setError(err.message));
  }, [user.role]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api('/school', 'PUT', form);
      setSaved(form);
      setMessage('School details save ho gayi');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My School</h1>
          <p>{canEdit ? "Keep your school's details up to date. Only admins can edit." : 'Only admins can edit these details.'}</p>
        </div>
      </div>

      <form className="card card-pad" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="cell-school" style={{ gap: 14 }}>
          <div className="school-avatar big">{initials(saved.name)}</div>
          <div>
            <h2 className="card-title">{saved.name || 'School'}</h2>
            <div style={{ marginTop: 6 }}>
              <span className={'badge ' + (active ? 'active' : 'inactive')}>{active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        </div>

        <div className="form-grid">
          <div className="field full">
            <label htmlFor="name">School name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} disabled={!canEdit} required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" value={form.email} onChange={handleChange} disabled={!canEdit} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} disabled={!canEdit} />
          </div>
          <div className="field">
            <label htmlFor="address">Address</label>
            <input id="address" name="address" value={form.address} onChange={handleChange} disabled={!canEdit} />
          </div>
          <div className="field">
            <label htmlFor="current_session">Current session</label>
            <input id="current_session" name="current_session" value={form.current_session} onChange={handleChange} disabled={!canEdit} placeholder="2026-27" />
          </div>
        </div>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        {canEdit && (
          <div className="form-actions">
            <button type="button" className="btn secondary" onClick={() => setForm(saved)}>Cancel</button>
            <button className="btn">Save changes</button>
          </div>
        )}
      </form>
    </>
  );
}
