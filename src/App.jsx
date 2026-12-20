import { useState } from 'react';
import Login from './pages/Login';
import MySchool from './pages/MySchool';
import AddSchool from './pages/AddSchool';
import Schools from './pages/Schools';
import { initials } from './helpers';

// chhote icons (SVG)
const icons = {
  cap: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" /></>,
  school: <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
};

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

const roleName = { super_admin: 'Super Admin', admin: 'School Admin', teacher: 'Teacher' };

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [page, setPage] = useState(user && user.role === 'super_admin' ? 'schools' : 'school');
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setPage(loggedInUser.role === 'super_admin' ? 'schools' : 'school');
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setMenuOpen(false);
  }

  function go(name) {
    setPage(name);
    setMenuOpen(false);
  }

  if (!user) return <Login onLogin={handleLogin} />;

  const isSuper = user.role === 'super_admin';
  const titles = { school: 'My School', schools: 'Schools', add: 'Add School' };

  return (
    <div className="shell">
      <nav className={'sidebar' + (menuOpen ? ' open' : '')}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-logo"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons.cap}</svg></div>
            School Manager
          </div>

          <div className="nav-group">
            <div className="nav-label">{isSuper ? 'Super Admin' : 'My School'}</div>

            {isSuper && (
              <>
                <button className={'nav-link' + (page === 'schools' ? ' active' : '')} onClick={() => go('schools')}>
                  <Icon name="school" /> Schools
                </button>
                <button className={'nav-link' + (page === 'add' ? ' active' : '')} onClick={() => go('add')}>
                  <Icon name="plus" /> Add School
                </button>
              </>
            )}

            {!isSuper && (
              <>
                <button className={'nav-link' + (page === 'school' ? ' active' : '')} onClick={() => go('school')}>
                  <Icon name="school" /> My School
                </button>
                <div className="nav-label" style={{ paddingTop: 20 }}>Coming soon</div>
                {['Classes', 'Students', 'Attendance', 'Fees'].map((n) => (
                  <div key={n} className="nav-soon">{n} <span className="soon-tag">Soon</span></div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="user-card">
          <div className="avatar">{initials(user.name)}</div>
          <div className="user-meta">
            <b>{user.name}</b>
            <button className="link-btn" onClick={handleLogout}>Sign out</button>
          </div>
        </div>
      </nav>

      <div className={'overlay' + (menuOpen ? ' show' : '')} onClick={() => setMenuOpen(false)} />

      <div className="main-col">
        <header className="mobile-bar">
          <button className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <h2>{titles[page]}</h2>
          <div className="avatar" title={roleName[user.role]}>{initials(user.name)}</div>
        </header>

        <main className="main">
          {page === 'school' && <MySchool user={user} />}
          {page === 'schools' && <Schools onAdd={() => go('add')} />}
          {page === 'add' && <AddSchool onCancel={() => go('schools')} onDone={() => go('schools')} />}
        </main>
      </div>
    </div>
  );
}
