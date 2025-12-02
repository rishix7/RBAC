import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { setTokens, clearTokens } from './api';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import TasksPage from './pages/TasksPage';
import TransactionsPage from './pages/TransactionsPage';
import AdminUsersPage from './pages/AdminUsersPage';

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const handleAuthSuccess = (data) => {
    setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setUser({
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    });
    navigate('/dashboard');
  };

  const handleLogout = () => {
    clearTokens();
    setUser(null);
    navigate('/login');
  };

  const RequireAuth = ({ children }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '16px' }}>
      <Navbar user={user} onLogout={handleLogout} />

      <main style={{ maxWidth: '900px', margin: '0 auto' }}>
        <Routes>
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage onLoginSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route
            path="/register"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <RegisterPage onRegisterSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard user={user} />
              </RequireAuth>
            }
          />
          <Route
            path="/tasks"
            element={
              <RequireAuth>
                <TasksPage user={user} />
              </RequireAuth>
            }
          />
          <Route
            path="/transactions"
            element={
              <RequireAuth>
                <TransactionsPage user={user} />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAuth>
                {user?.role === 'admin' ? (
                  <AdminUsersPage />
                ) : (
                  <p>You are not authorized to view this page.</p>
                )}
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
