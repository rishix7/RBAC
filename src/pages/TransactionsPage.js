import React, { useState, useEffect } from 'react';
import { apiFetch } from '../api';

function TransactionsPage({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [type, setType] = useState('purchase');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canCreate = user && (user.role === 'admin' || user.role === 'manager');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/transactions');
        setTransactions(data);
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
      await apiFetch('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type,
          amount: Number(amount),
          description,
        }),
      });
      setAmount('');
      setDescription('');
      setSuccess('Transaction recorded');
      const updated = await apiFetch('/transactions');
      setTransactions(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Transactions</h2>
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
          <h3>New Purchase / Sale</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="purchase">Purchase</option>
              <option value="sale">Sale</option>
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit">Add Transaction</button>
          </form>
        </div>
      ) : (
        <p>As {user.role}, you cannot create transactions (read only).</p>
      )}

      <h3>All Transactions</h3>
      <ul>
        {transactions.map((tx) => (
          <li key={tx._id}>
            [{tx.type}] {tx.amount} – {tx.description || 'No description'} (by{' '}
            {tx.createdBy?.name || 'Unknown'})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TransactionsPage;
