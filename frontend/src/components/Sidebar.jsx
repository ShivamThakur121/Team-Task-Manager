import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, LogOut, CheckSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  const linkStyle = {
    display: 'flex',
    alignItems: 'center',
    padding: '0.875rem 1rem',
    borderRadius: '8px',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
    gap: '0.75rem',
    transition: 'var(--transition)',
    fontWeight: '500'
  };

  const activeStyle = {
    ...linkStyle,
    background: 'rgba(99, 102, 241, 0.1)',
    color: 'var(--accent-color)'
  };

  return (
    <aside style={{
      width: '250px',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      background: 'var(--bg-secondary)',
      borderRight: 'var(--glass-border)',
      padding: '2rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
        <div style={{ background: 'var(--accent-color)', padding: '0.5rem', borderRadius: '8px' }}>
          <CheckSquare size={24} color="white" />
        </div>
        <h2 style={{ fontSize: '1.25rem', letterSpacing: '-0.5px' }}>TeamTask</h2>
      </div>

      <nav style={{ flex: 1 }}>
        <NavLink to="/" style={({ isActive }) => isActive ? activeStyle : linkStyle}>
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>
        <NavLink to="/projects" style={({ isActive }) => isActive ? activeStyle : linkStyle}>
          <FolderKanban size={20} />
          Projects
        </NavLink>
      </nav>

      <div style={{ borderTop: 'var(--glass-border)', paddingTop: '1.5rem', marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, #6366f1, #ec4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: 'white'
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontWeight: '600', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.email}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          style={{
            ...linkStyle,
            width: '100%',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0.75rem 1rem'
          }}
          onMouseOver={(e) => { e.currentTarget.style.color = 'var(--danger-color)'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
          onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
