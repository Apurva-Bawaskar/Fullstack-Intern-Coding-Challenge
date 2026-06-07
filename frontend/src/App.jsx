import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Modal from './components/Modal';
import ChangePassword from './components/ChangePassword';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import OwnerDashboard from './pages/OwnerDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // 'login' or 'signup'
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Load user from LocalStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('store_rating_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse stored user:', e);
        localStorage.removeItem('store_rating_user');
      }
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('store_rating_user', JSON.stringify(userData));
  };

  const handleSignupSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('store_rating_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('store_rating_user');
    setView('login');
  };

  const renderDashboard = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'admin':
        return <AdminDashboard token={user.token} />;
      case 'store_owner':
        return <OwnerDashboard token={user.token} />;
      case 'user':
      default:
        return <UserDashboard token={user.token} />;
    }
  };

  return (
    <div>
      {/* If logged in, show Navbar and appropriate Dashboard */}
      {user ? (
        <>
          <Navbar 
            user={user} 
            onLogout={handleLogout} 
            onChangePasswordClick={() => setIsChangePasswordOpen(true)} 
          />
          {renderDashboard()}

          {/* Reusable password modal */}
          <Modal 
            isOpen={isChangePasswordOpen} 
            onClose={() => setIsChangePasswordOpen(false)} 
            title="Update Your Password"
          >
            <ChangePassword 
              token={user.token} 
              onClose={() => setIsChangePasswordOpen(false)} 
            />
          </Modal>
        </>
      ) : (
        /* If not logged in, show login or signup pages */
        <>
          {view === 'login' ? (
            <Login 
              onLoginSuccess={handleLoginSuccess} 
              onGoToSignup={() => setView('signup')} 
            />
          ) : (
            <Signup 
              onSignupSuccess={handleSignupSuccess} 
              onGoToLogin={() => setView('login')} 
            />
          )}
        </>
      )}
    </div>
  );
}
