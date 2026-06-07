import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Store, Star, Users, ArrowUpDown, RefreshCw } from 'lucide-react';
import StarRating from '../components/StarRating';

export default function OwnerDashboard({ token }) {
  const [storeInfo, setStoreInfo] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('DESC');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('http://localhost:5000/api/owner/dashboard', {
        params: {
          sortBy,
          sortOrder
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      setStoreInfo(res.data.store);
      setRatings(res.data.ratings);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load store owner dashboard.');
    } finally {
      setLoading(false);
    }
  }, [token, sortBy, sortOrder]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const toggleSort = (field) => {
    setSortBy(field);
    setSortOrder(prev => (sortBy === field && prev === 'ASC' ? 'DESC' : 'ASC'));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container fade-in">
      {loading && !storeInfo ? (
        <div className="loading" style={{ marginTop: '5rem' }}>
          <RefreshCw size={40} className="spin" style={{ marginBottom: '1rem' }} />
          <div>Loading your store dashboard...</div>
        </div>
      ) : error ? (
        <div className="alert alert-error" style={{ maxWidth: '600px', margin: '3rem auto' }}>
          <span>{error}</span>
        </div>
      ) : (
        <div>
          {/* Store Owner Header */}
          <div className="flex-row-between" style={{ marginBottom: '2.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '10px', background: 'rgba(102, 252, 241, 0.1)', color: 'var(--accent-primary)' }}>
                  <Store size={28} />
                </div>
                <h1>{storeInfo?.name} Dashboard</h1>
              </div>
              <p style={{ color: 'var(--text-secondary)' }}>{storeInfo?.address}</p>
            </div>
            <button className="btn btn-secondary" onClick={fetchDashboardData} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Stats Summary cards */}
          <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
            <div className="stat-card">
              <Star size={32} color="var(--color-warning)" />
              <div className="stat-val" style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span>{storeInfo?.averageRating}</span>
                <span style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>/ 5.0</span>
              </div>
              <div className="stat-lbl">Average Rating</div>
            </div>

            <div className="stat-card">
              <Users size={32} color="var(--accent-primary)" />
              <div className="stat-val">{storeInfo?.totalRatings}</div>
              <div className="stat-lbl">Total Customer Reviews</div>
            </div>
          </div>

          {/* List of customer reviews */}
          <h2>Customer Ratings & Reviews</h2>
          <div className="table-container">
            {ratings.length === 0 ? (
              <div className="no-data">No ratings have been submitted for your store yet.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th onClick={() => toggleSort('name')}>
                      Customer Name <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => toggleSort('email')}>
                      Customer Email <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => toggleSort('rating')}>
                      Submitted Rating <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => toggleSort('createdAt')}>
                      Date Submitted <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ratings.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: '600' }}>{item.userName}</td>
                      <td>{item.userEmail}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <StarRating rating={item.rating} />
                          <span style={{ fontWeight: 600, color: 'var(--color-warning)' }}>{item.rating}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {formatDate(item.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
