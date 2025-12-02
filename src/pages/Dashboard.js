import React, { useState, useEffect } from 'react';
import { apiFetch } from '../api';

function Dashboard({ user }) {
  const [summary, setSummary] = useState({
    userCount: 0,
    taskCount: 0,
    transactionCount: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const [users, tasks, transactions] = await Promise.all([
          apiFetch('/users'),
          apiFetch('/tasks'),
          apiFetch('/transactions'),
        ]);

        setSummary({
          userCount: users.length,
          taskCount: tasks.length,
          transactionCount: transactions.length,
        });
      } catch (err) {
        setError(err.message);
      }
    };

    load();
  }, [user]);

  if (!user) {
    return <p>No user data. Please log in again.</p>;
  }

  const role = user.role;

  return (
    <div>
      <h2>Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <p>
        Welcome, <b>{user.name}</b> ({role})
      </p>
      <p>
        {role === 'admin'
          ? 'You can manage everything including user roles.'
          : role === 'manager'
          ? 'You can assign tasks and manage purchases/sales.'
          : 'You can monitor everything (read-only).'}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginTop: '16px',
        }}
      >
        <div style={{ border: '1px solid #ddd', padding: '12px', borderRadius: '6px' }}>
          <h3>Total Users</h3>
          <p style={{ fontSize: '20px', margin: 0 }}>{summary.userCount}</p>
        </div>

        <div style={{ border: '1px solid #ddd', padding: '12px', borderRadius: '6px' }}>
          <h3>Total Tasks</h3>
          <p style={{ fontSize: '20px', margin: 0 }}>{summary.taskCount}</p>
        </div>

        <div style={{ border: '1px solid #ddd', padding: '12px', borderRadius: '6px' }}>
          <h3>Total Transactions</h3>
          <p style={{ fontSize: '20px', margin: 0 }}>{summary.transactionCount}</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
