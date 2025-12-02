import React, { useState, useEffect } from 'react';
import { apiFetch } from '../api';

function TasksPage({ user }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]); // for assigning to employees
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canCreate = user && (user.role === 'admin' || user.role === 'manager');

  useEffect(() => {
    const load = async () => {
      try {
        const [tasksData, usersData] = await Promise.all([
          apiFetch('/tasks'),
          apiFetch('/users'),
        ]);
        setTasks(tasksData);
        setUsers(usersData);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          assignedTo: assignedTo || null,
        }),
      });
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setSuccess('Task created');
      const updated = await apiFetch('/tasks');
      setTasks(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Tasks</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}

      {canCreate ? (
        <div
          style={{
            border: '1px solid #ddd',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px',
          }}
        >
          <h3>Create Task</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users
                .filter((u) => u.role === 'employee')
                .map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </option>
                ))}
            </select>
            <button type="submit">Create Task</button>
          </form>
        </div>
      ) : (
        <p>As {user.role}, you cannot create tasks (read only).</p>
      )}

      <h3>All Tasks</h3>
      <ul>
        {tasks.map((t) => (
          <li key={t._id}>
            <b>{t.title}</b> – {t.description || 'No description'} – Assigned to:{' '}
            {t.assignedTo ? t.assignedTo.name : 'None'} – Created by:{' '}
            {t.createdBy?.name || 'Unknown'}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TasksPage;
