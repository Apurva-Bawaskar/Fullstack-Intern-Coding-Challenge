import React, { useState } from 'react';
import { Store, ShieldAlert, ArrowLeft, UserPlus } from 'lucide-react';
import axios from 'axios';

export default function Signup({ onSignupSuccess, onGoToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    // Name validation
    if (name.length < 20 || name.length > 60) {
      setError('Name must be between 20 and 60 characters.');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    // Address validation
    if (address.length > 400) {
      setError('Address must not exceed 400 characters.');
      return false;
    }

    // Password validation
    if (password.length < 8 || password.length > 16) {
      setError('Password must be between 8 and 16 characters.');
      return false;
    }
    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter.');
      return false;
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      setError('Password must contain at least one special character.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', {
        name,
        email,
        address,
        password
      });
      onSignupSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card fade-in" style={{ maxWidth: '550px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            display: 'inline-flex',
            padding: '1rem',
            borderRadius: '50%',
            background: 'rgba(102, 252, 241, 0.1)',
            color: 'var(--accent-primary)',
            marginBottom: '0.75rem'
          }}>
            <UserPlus size={36} />
          </div>
          <h1>Create an Account</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign up to explore and rate stores</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              className="form-control"
              placeholder="e.g. Jonathan Christopher Miller Senior"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="form-helper">Requires min 20 characters (Max 60). Current length: {name.length}</div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="e.g. user@ratingplatform.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              className="form-control"
              rows="2"
              placeholder="e.g. 123 Maple Street, Apt 4B, Springfield, IL"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            ></textarea>
            <div className="form-helper">Max 400 characters. Current length: {address.length}</div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="form-helper">8-16 characters, must include 1 uppercase and 1 special character.</div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem' }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', border: 'none', background: 'transparent', color: 'var(--text-secondary)' }}
            onClick={onGoToLogin}
          >
            <ArrowLeft size={16} />
            <span>Back to Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
}
