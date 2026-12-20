import { useEffect, useState } from 'react';
import { api } from '../api';
import { initials } from '../helpers';

const searchIcon = (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
);

function StatusBadge({ active }) {
  return <span className={'badge ' + (active ? 'active' : 'inactive')}>{active ? 'Active' : 'Inactive'}</span>;
}

export default function Schools({ onAdd }) {
  const [schools, setSchools] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '', current_session: '' });

  // GET /api/schools  (list)
  useEffect(() => {
    api('/schools')
      .then(setSchools)
      .catch((err) => setError(err.message));
  }, []);

  // GET /api/schools/:id  (ek school ki details)
  async function openSchool(id) {
    setError('');
    try {
      setSelected(await api('/schools/' + id));
    } catch (err) {
      setError(err.message);
    }
  }

  // PUT /api/schools/:id  (edit ya activate/deactivate)
  async function saveSchool(id, changes) {
    setError('');
    setMessage('');
    try {
      const updated = await api('/schools/' + id, 'PUT', changes);
      setSelected(updated);
      setSchools(schools.map((s) => (s.id === id ? { ...s, ...updated } : s)));
      setEditing(false);
      setMessage('School update ho gaya');
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit() {
    setForm({
      name: selected.name || '',
      address: selected.address || '',
      phone: selected.phone || '',
      email: selected.email || '',
      current_session: selected.current_session || '',
    });
    setEditing(true);
  }

  function toggleActive() {
    const word = selected.is_active ? 'deactivate' : 'activate';
    if (window.confirm('Kya aap "' + selected.name + '" ko ' + word + ' karna chahte ho?')) {
      saveSchool(selected.id, { is_active: !selected.is_active });
    }
  }

  // ---------- School details ----------
  if (selected) {
    const userCount = (schools.find((s) => s.id === selected.id) || {}).user_count;
    return (
      <>
        <button className="back" onClick={() => { setSelected(null); setEditing(false); setMessage(''); setError(''); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          Back to schools
        </button>

        <div className="detail-head">
          <div className="school-avatar big">{initials(selected.name)}</div>
          <div>
            <h1>{selected.name}</h1>
            <div className="detail-sub">
              <StatusBadge active={selected.is_active} />
              <span>Added {new Date(selected.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          {!editing && (
            <div className="form-actions" style={{ marginLeft: 'auto', marginTop: 0 }}>
              <button className="btn secondary" onClick={startEdit}>Edit</button>
              <button className="btn secondary" onClick={toggleActive}>{selected.is_active ? 'Deactivate' : 'Activate'}</button>
            </div>
          )}
        </div>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        <div className="detail-grid">
          <div className="card card-pad">
            <h2 className="card-title">School information</h2>
            {editing ? (
              <form
                onSubmit={(e) => { e.preventDefault(); saveSchool(selected.id, form); }}
                style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}
              >
                <div className="form-grid">
                  <div className="field full">
                    <label htmlFor="e-name">School name</label>
                    <input id="e-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="field">
                    <label htmlFor="e-email">Email</label>
                    <input id="e-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-phone">Phone</label>
                    <input id="e-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-address">Address</label>
                    <input id="e-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="e-session">Session</label>
                    <input id="e-session" value={form.current_session} onChange={(e) => setForm({ ...form, current_session: e.target.value })} placeholder="2026-27" />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn secondary" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="btn">Save changes</button>
                </div>
              </form>
            ) : (
              <dl className="info-list">
                <dt>School name</dt><dd>{selected.name}</dd>
                <dt>Email</dt><dd>{selected.email || '-'}</dd>
                <dt>Phone</dt><dd>{selected.phone || '-'}</dd>
                <dt>Address</dt><dd>{selected.address || '-'}</dd>
                <dt>Session</dt><dd>{selected.current_session}</dd>
              </dl>
            )}
          </div>

          <div className="card card-pad">
            <h2 className="card-title">Users</h2>
            <p className="card-sub">Admins and teachers in this school</p>
            <div className="stat-big">{userCount ?? '-'}</div>
          </div>
        </div>
      </>
    );
  }

  // ---------- Schools list ----------
  const activeCount = schools.filter((s) => s.is_active).length;
  const inactiveCount = schools.length - activeCount;

  const shown = schools.filter((s) => {
    if (filter === 'active' && !s.is_active) return false;
    if (filter === 'inactive' && s.is_active) return false;
    const text = (s.name + ' ' + (s.address || '') + ' ' + (s.email || '')).toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const tabs = [['all', 'All', schools.length], ['active', 'Active', activeCount], ['inactive', 'Inactive', inactiveCount]];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Schools</h1>
          <p>{schools.length} schools in total. Open one to see its details.</p>
        </div>
        <button className="btn desktop-only" onClick={onAdd}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          Add School
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="card" style={{ overflow: 'hidden' }}>
        <div className="list-toolbar">
          <div className="search">
            {searchIcon}
            <input type="search" aria-label="Search schools" placeholder="Search by school or address" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="tabs">
            {tabs.map(([key, label, count]) => (
              <button key={key} className={'tab' + (filter === key ? ' active' : '')} onClick={() => setFilter(key)}>
                {label} {count}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop: table */}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>School</th>
                <th>Contact</th>
                <th>Session</th>
                <th>Users</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="cell-school">
                      <div className="school-avatar">{initials(s.name)}</div>
                      <div><b>{s.name}</b><span>{s.address || 'No address'}</span></div>
                    </div>
                  </td>
                  <td>{s.email || s.phone || '-'}</td>
                  <td>{s.current_session}</td>
                  <td>{s.user_count}</td>
                  <td><StatusBadge active={s.is_active} /></td>
                  <td><button className="row-link" onClick={() => openSchool(s.id)}>View</button></td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr><td colSpan="6" className="empty">Koi school nahi mila</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile: cards */}
        <div className="school-cards">
          {shown.map((s) => (
            <button key={s.id} className="school-card" onClick={() => openSchool(s.id)}>
              <div className="school-avatar">{initials(s.name)}</div>
              <div className="grow"><b>{s.name}</b><span className="sub">{s.address || s.current_session}</span></div>
              <StatusBadge active={s.is_active} />
            </button>
          ))}
          {shown.length === 0 && <div className="empty">Koi school nahi mila</div>}
        </div>

        <div className="list-foot">Showing {shown.length} of {schools.length} schools</div>
      </section>

      <button className="btn mobile-add" onClick={onAdd}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        Add School
      </button>
    </>
  );
}
