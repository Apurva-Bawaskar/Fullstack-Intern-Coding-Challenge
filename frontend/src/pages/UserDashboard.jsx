import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Search, Store, Compass, CheckCircle2, ShieldAlert, ArrowUpDown } from 'lucide-react';
import StarRating from '../components/StarRating';

export default function UserDashboard({ token }) {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        name: searchName,
        address: searchAddress,
        sortBy,
        sortOrder
      };
      const res = await axios.get('http://localhost:5000/api/stores', {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      setStores(res.data);
    } catch (err) {
      console.error('Error fetching stores:', err);
    } finally {
      setLoading(false);
    }
  }, [token, searchName, searchAddress, sortBy, sortOrder]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRateStore = async (storeId, ratingVal) => {
    setAlertInfo({ type: '', message: '' });
    try {
      const res = await axios.post(
        `http://localhost:5000/api/stores/${storeId}/rate`,
        { rating: ratingVal },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Update store list in-place to avoid a full re-fetch and maintain scroll position/animation state!
      setStores(prev => prev.map(store => {
        if (store.id === storeId) {
          return {
            ...store,
            averageRating: res.data.averageRating,
            userRating: ratingVal
          };
        }
        return store;
      }));

      setAlertInfo({
        type: 'success',
        message: `${res.data.message}`
      });
      setTimeout(() => setAlertInfo({ type: '', message: '' }), 3000);
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit rating.'
      });
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  return (
    <div className="container fade-in">
      <div className="flex-row-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Store Explorer</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Discover local registered stores and share your feedback</p>
        </div>
      </div>

      {alertInfo.message && (
        <div className={`alert alert-${alertInfo.type}`} style={{ maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
          {alertInfo.type === 'success' ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
          <span>{alertInfo.message}</span>
        </div>
      )}

      {/* Controls: Search and Sort */}
      <div className="controls-bar" style={{ background: 'var(--glass-bg)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
        <div className="search-filter-group">
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by Store Name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by Address..."
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
          />
          <button className="btn btn-primary" onClick={fetchStores}>
            <Search size={16} />
            <span>Search</span>
          </button>
        </div>

        {/* Sort Toggles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Sort by:</span>
          <button 
            className={`btn ${sortBy === 'name' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            onClick={() => toggleSort('name')}
          >
            Name {sortBy === 'name' && (sortOrder === 'ASC' ? '▲' : '▼')}
          </button>
          <button 
            className={`btn ${sortBy === 'address' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            onClick={() => toggleSort('address')}
          >
            Address {sortBy === 'address' && (sortOrder === 'ASC' ? '▲' : '▼')}
          </button>
          <button 
            className={`btn ${sortBy === 'rating' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            onClick={() => toggleSort('rating')}
          >
            Overall Rating {sortBy === 'rating' && (sortOrder === 'ASC' ? '▲' : '▼')}
          </button>
          <button 
            className={`btn ${sortBy === 'userRating' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            onClick={() => toggleSort('userRating')}
          >
            My Rating {sortBy === 'userRating' && (sortOrder === 'ASC' ? '▲' : '▼')}
          </button>
        </div>
      </div>

      {/* Store Listings */}
      {loading && stores.length === 0 ? (
        <div className="loading" style={{ marginTop: '3rem' }}>
          <Compass size={40} className="spin" style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }} />
          <div>Finding stores near you...</div>
        </div>
      ) : stores.length === 0 ? (
        <div className="no-data" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '12px', marginTop: '1.5rem' }}>
          No stores found matching your search. Try adjusting filters.
        </div>
      ) : (
        <div className="store-grid">
          {stores.map(store => (
            <div className="store-card fade-in" key={store.id}>
              <div>
                <div className="store-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(102, 252, 241, 0.1)', color: 'var(--accent-primary)' }}>
                      <Store size={20} />
                    </div>
                    <div className="store-title">{store.name}</div>
                  </div>
                  <div className="store-address">{store.address}</div>
                </div>

                <div className="rating-display">
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Overall:</span>
                  <StarRating rating={Math.round(parseFloat(store.averageRating || 0))} />
                  <span className="rating-badge">
                    {parseFloat(store.averageRating || 0).toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="star-rating-input">
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {store.userRating ? 'Modify Your Rating:' : 'Rate This Store:'}
                  </div>
                  <StarRating 
                    rating={store.userRating || 0} 
                    interactive={true} 
                    onRate={(ratingVal) => handleRateStore(store.id, ratingVal)} 
                  />
                </div>
                {store.userRating && (
                  <div className="rating-text" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Rated: {store.userRating} ★
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
