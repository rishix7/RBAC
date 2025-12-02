import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '10px 16px',
        borderBottom: '1px solid #ddd',
        marginBottom: '16px',
      }}
    >
      <div>
        <Link to="/dashboard" style={{ marginRight: '12px' }}>Dashboard</Link>
        <Link to="/tasks" style={{ marginRight: '12px' }}>Tasks</Link>
        <Link to="/transactions" style={{ marginRight: '12px' }}>Transactions</Link>
        {user?.role === 'admin' && (
          <Link to="/admin/users">Manage Users</Link>
        )}
      </div>
      <div>
        {user ? (
          <>
            <span>
              {user.name} ({user.role})
            </span>
            <button
              onClick={onLogout}
              style={{ marginLeft: '8px' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ marginRight: '8px' }}>Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
