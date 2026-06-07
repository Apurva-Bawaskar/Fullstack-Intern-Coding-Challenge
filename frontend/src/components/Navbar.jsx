import React from 'react';
import { LogOut, Key, User, Store } from 'lucide-react';

export default function Navbar({ user, onLogout, onChangePasswordClick }) {
  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="logo">
        <Store size={24} />
        <span>StoreRating</span>
      </div>
      <div className="nav-links">
        <div className="nav-user">
          <User size={18} />
          <span>{user.name}</span>
          <span className="role-badge">{user.role.replace('_', ' ')}</span>
        </div>
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }} 
          onClick={onChangePasswordClick}
        >
          <Key size={14} />
          <span>Password</span>
        </button>
        <button className="btn btn-logout" onClick={onLogout}>
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}
