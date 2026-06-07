import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  Users, Store, Star, ArrowUpDown, Plus, Search, Filter, RefreshCw, Eye 
} from 'lucide-react';
import Modal from '../components/Modal';
import StarRating from '../components/StarRating';

export default function AdminDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loadingStats, setLoadingStats] = useState(false);

  // Listing Data States
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // Filters & Sorting States
  const [storeFilter, setStoreFilter] = useState({ name: '', email: '', address: '' });
  const [userFilter, setUserFilter] = useState({ name: '', email: '', address: '', role: '' });
  const [allUserFilter, setAllUserFilter] = useState({ name: '', email: '', address: '', role: '' });

  const [storeSort, setStoreSort] = useState({ field: 'name', order: 'ASC' });
  const [userSort, setUserSort] = useState({ field: 'name', order: 'ASC' });
  const [allUserSort, setAllUserSort] = useState({ field: 'name', order: 'ASC' });

  // Modal States
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  // Form States
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [newStore, setNewStore] = useState({ storeName: '', storeEmail: '', storeAddress: '', ownerPassword: '' });

  // Fetch stats
  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await axios.get('http://localhost:5000/api/admin/dashboard-stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoadingStats(false);
    }
  }, [token]);

  // Fetch stores
  const fetchStores = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = {
        name: storeFilter.name,
        email: storeFilter.email,
        address: storeFilter.address,
        sortBy: storeSort.field,
        sortOrder: storeSort.order
      };
      const res = await axios.get('http://localhost:5000/api/admin/stores', {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      setStores(res.data);
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setLoadingList(false);
    }
  }, [token, storeFilter, storeSort]);

  // Fetch users (normal & admin)
  const fetchUsers = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = {
        name: userFilter.name,
        email: userFilter.email,
        address: userFilter.address,
        role: userFilter.role,
        sortBy: userSort.field,
        sortOrder: userSort.order
      };
      const res = await axios.get('http://localhost:5000/api/admin/users', {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingList(false);
    }
  }, [token, userFilter, userSort]);

  // Fetch all users (detailed list, including owner rating)
  const fetchAllUsers = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = {
        name: allUserFilter.name,
        email: allUserFilter.email,
        address: allUserFilter.address,
        role: allUserFilter.role,
        sortBy: allUserSort.field,
        sortOrder: allUserSort.order
      };
      const res = await axios.get('http://localhost:5000/api/admin/all-users', {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch all users:', err);
    } finally {
      setLoadingList(false);
    }
  }, [token, allUserFilter, allUserSort]);

  // Initial stats fetch
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Fetch data on active tab change
  useEffect(() => {
    if (activeTab === 'stores') fetchStores();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'all-users') fetchAllUsers();
  }, [activeTab, fetchStores, fetchUsers, fetchAllUsers]);

  // Sorting handlers
  const handleStoreSort = (field) => {
    setStoreSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC'
    }));
  };

  const handleUserSort = (field) => {
    setUserSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC'
    }));
  };

  const handleAllUserSort = (field) => {
    setAllUserSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC'
    }));
  };

  // Add User Form Submission
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    // Validations
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      setModalError('Name must be between 20 and 60 characters.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUser.email)) {
      setModalError('Please enter a valid email address.');
      return;
    }
    if (newUser.address.length > 400) {
      setModalError('Address must not exceed 400 characters.');
      return;
    }
    if (newUser.password.length < 8 || newUser.password.length > 16) {
      setModalError('Password must be between 8 and 16 characters.');
      return;
    }
    if (!/[A-Z]/.test(newUser.password)) {
      setModalError('Password must contain at least one uppercase letter.');
      return;
    }
    if (!/[^A-Za-z0-9]/.test(newUser.password)) {
      setModalError('Password must contain at least one special character.');
      return;
    }

    setModalLoading(true);
    try {
      await axios.post(
        'http://localhost:5000/api/admin/users',
        newUser,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setModalSuccess('User created successfully!');
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchStats();
      if (activeTab === 'users') fetchUsers();
      setTimeout(() => setIsAddUserOpen(false), 1500);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to create user.');
    } finally {
      setModalLoading(false);
    }
  };

  // Add Store Form Submission
  const handleAddStoreSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    if (newStore.storeName.length < 3 || newStore.storeName.length > 100) {
      setModalError('Store Name must be between 3 and 100 characters.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newStore.storeEmail)) {
      setModalError('Please enter a valid email address.');
      return;
    }
    if (newStore.storeAddress.length > 400) {
      setModalError('Address must not exceed 400 characters.');
      return;
    }
    if (newStore.ownerPassword.length < 8 || newStore.ownerPassword.length > 16) {
      setModalError('Owner Password must be between 8 and 16 characters.');
      return;
    }
    if (!/[A-Z]/.test(newStore.ownerPassword)) {
      setModalError('Owner Password must contain at least one uppercase letter.');
      return;
    }
    if (!/[^A-Za-z0-9]/.test(newStore.ownerPassword)) {
      setModalError('Owner Password must contain at least one special character.');
      return;
    }

    setModalLoading(true);
    try {
      await axios.post(
        'http://localhost:5000/api/admin/stores',
        newStore,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setModalSuccess('Store and Owner created successfully!');
      setNewStore({ storeName: '', storeEmail: '', storeAddress: '', ownerPassword: '' });
      fetchStats();
      if (activeTab === 'stores') fetchStores();
      setTimeout(() => setIsAddStoreOpen(false), 1500);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to create store.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="container fade-in">
      <div className="flex-row-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Administrator Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage stores, users, and view platform statistics</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={fetchStats} disabled={loadingStats}>
            <RefreshCw size={16} className={loadingStats ? 'spin' : ''} />
            <span>Refresh Stats</span>
          </button>
          <button className="btn btn-primary" onClick={() => { setModalError(''); setModalSuccess(''); setIsAddStoreOpen(true); }}>
            <Plus size={16} />
            <span>Add Store</span>
          </button>
          <button className="btn btn-primary" onClick={() => { setModalError(''); setModalSuccess(''); setIsAddUserOpen(true); }}>
            <Plus size={16} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-container">
        <button 
          className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          Stores List
        </button>
        <button 
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Admins & Normal Users
        </button>
        <button 
          className={`tab ${activeTab === 'all-users' ? 'active' : ''}`}
          onClick={() => setActiveTab('all-users')}
        >
          All Users Details
        </button>
      </div>

      {/* Overview/Stats tab */}
      {activeTab === 'stats' && (
        <div className="stats-grid">
          <div className="stat-card">
            <Users size={32} color="var(--accent-primary)" />
            <div className="stat-val">{stats.totalUsers}</div>
            <div className="stat-lbl">Registered Users</div>
          </div>
          <div className="stat-card">
            <Store size={32} color="var(--accent-primary)" />
            <div className="stat-val">{stats.totalStores}</div>
            <div className="stat-lbl">Registered Stores</div>
          </div>
          <div className="stat-card">
            <Star size={32} color="var(--accent-primary)" />
            <div className="stat-val">{stats.totalRatings}</div>
            <div className="stat-lbl">Ratings Submitted</div>
          </div>
        </div>
      )}

      {/* Stores tab */}
      {activeTab === 'stores' && (
        <div>
          {/* Controls */}
          <div className="controls-bar">
            <div className="search-filter-group">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Store Name..."
                value={storeFilter.name}
                onChange={(e) => setStoreFilter(prev => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Email..."
                value={storeFilter.email}
                onChange={(e) => setStoreFilter(prev => ({ ...prev, email: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Address..."
                value={storeFilter.address}
                onChange={(e) => setStoreFilter(prev => ({ ...prev, address: e.target.value }))}
              />
              <button className="btn btn-primary" onClick={fetchStores}>
                <Search size={16} />
                <span>Search</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {loadingList ? (
              <div className="loading">Loading stores...</div>
            ) : stores.length === 0 ? (
              <div className="no-data">No stores found matching the filters.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleStoreSort('name')}>
                      Store Name <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleStoreSort('email')}>
                      Email <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleStoreSort('address')}>
                      Address <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleStoreSort('rating')}>
                      Overall Rating <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map(store => (
                    <tr key={store.id}>
                      <td style={{ fontWeight: '600' }}>{store.name}</td>
                      <td>{store.email}</td>
                      <td>{store.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <StarRating rating={Math.round(parseFloat(store.averageRating || 0))} />
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            ({parseFloat(store.averageRating || 0).toFixed(1)})
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Admins & Normal Users tab */}
      {activeTab === 'users' && (
        <div>
          {/* Controls */}
          <div className="controls-bar">
            <div className="search-filter-group">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Name..."
                value={userFilter.name}
                onChange={(e) => setUserFilter(prev => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Email..."
                value={userFilter.email}
                onChange={(e) => setUserFilter(prev => ({ ...prev, email: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Address..."
                value={userFilter.address}
                onChange={(e) => setUserFilter(prev => ({ ...prev, address: e.target.value }))}
              />
              <select
                className="filter-select"
                value={userFilter.role}
                onChange={(e) => setUserFilter(prev => ({ ...prev, role: e.target.value }))}
              >
                <option value="">All Roles</option>
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
              </select>
              <button className="btn btn-primary" onClick={fetchUsers}>
                <Search size={16} />
                <span>Search</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {loadingList ? (
              <div className="loading">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="no-data">No users found matching the filters.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleUserSort('name')}>
                      Name <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleUserSort('email')}>
                      Email <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleUserSort('address')}>
                      Address <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleUserSort('role')}>
                      Role <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: '600' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.address}</td>
                      <td>
                        <span className={u.role === 'admin' ? 'badge-role-admin' : 'badge-role-user'}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* All Users Detailed List tab */}
      {activeTab === 'all-users' && (
        <div>
          {/* Controls */}
          <div className="controls-bar">
            <div className="search-filter-group">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Name..."
                value={allUserFilter.name}
                onChange={(e) => setAllUserFilter(prev => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Email..."
                value={allUserFilter.email}
                onChange={(e) => setAllUserFilter(prev => ({ ...prev, email: e.target.value }))}
              />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by Address..."
                value={allUserFilter.address}
                onChange={(e) => setAllUserFilter(prev => ({ ...prev, address: e.target.value }))}
              />
              <select
                className="filter-select"
                value={allUserFilter.role}
                onChange={(e) => setAllUserFilter(prev => ({ ...prev, role: e.target.value }))}
              >
                <option value="">All Roles</option>
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
              <button className="btn btn-primary" onClick={fetchAllUsers}>
                <Search size={16} />
                <span>Search</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {loadingList ? (
              <div className="loading">Loading directory...</div>
            ) : allUsers.length === 0 ? (
              <div className="no-data">No user profiles found.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleAllUserSort('name')}>
                      Name <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleAllUserSort('email')}>
                      Email <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleAllUserSort('address')}>
                      Address <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleAllUserSort('role')}>
                      Role <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                    <th onClick={() => handleAllUserSort('rating')}>
                      Store Rating <ArrowUpDown size={14} className="sort-icon" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: '600' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.address}</td>
                      <td>
                        <span className={
                          u.role === 'admin' 
                            ? 'badge-role-admin' 
                            : u.role === 'store_owner' 
                              ? 'badge-role-owner' 
                              : 'badge-role-user'
                        }>
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {u.role === 'store_owner' ? (
                          u.storeRating ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <StarRating rating={Math.round(parseFloat(u.storeRating))} />
                              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                ({parseFloat(u.storeRating).toFixed(1)})
                              </span>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.85rem', color: 'rgba(197, 198, 199, 0.4)' }}>
                              No ratings yet
                            </span>
                          )
                        ) : (
                          <span style={{ color: 'rgba(197, 198, 199, 0.3)', fontSize: '0.85rem' }}>
                            N/A (Not Owner)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Add User Modal */}
      <Modal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Add New User (Admin or Normal)">
        <form onSubmit={handleAddUserSubmit}>
          {modalError && <div className="alert alert-error">{modalError}</div>}
          {modalSuccess && <div className="alert alert-success">{modalSuccess}</div>}

          <div className="form-group">
            <label htmlFor="modal_name">Full Name</label>
            <input
              id="modal_name"
              type="text"
              className="form-control"
              placeholder="e.g. Elizabeth Joan Montgomery"
              value={newUser.name}
              onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
              required
            />
            <div className="form-helper">Min 20 characters, Max 60. Current: {newUser.name.length}</div>
          </div>

          <div className="form-group">
            <label htmlFor="modal_email">Email Address</label>
            <input
              id="modal_email"
              type="email"
              className="form-control"
              placeholder="e.g. developer@ratingplatform.com"
              value={newUser.email}
              onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="modal_address">Address</label>
            <textarea
              id="modal_address"
              className="form-control"
              rows="2"
              placeholder="e.g. 789 Silicon Valley Rd, Building B, San Jose, CA"
              value={newUser.address}
              onChange={(e) => setNewUser(prev => ({ ...prev, address: e.target.value }))}
              required
            ></textarea>
            <div className="form-helper">Max 400 characters. Current: {newUser.address.length}</div>
          </div>

          <div className="form-group">
            <label htmlFor="modal_password">Password</label>
            <input
              id="modal_password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={newUser.password}
              onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
              required
            />
            <div className="form-helper">8-16 characters, 1 uppercase, 1 special character.</div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="modal_role">Role</label>
            <select
              id="modal_role"
              className="form-control"
              value={newUser.role}
              onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
            >
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddUserOpen(false)} disabled={modalLoading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={modalLoading}>
              {modalLoading ? 'Adding...' : 'Add User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Store Modal */}
      <Modal isOpen={isAddStoreOpen} onClose={() => setIsAddStoreOpen(false)} title="Register Store & Owner">
        <form onSubmit={handleAddStoreSubmit}>
          {modalError && <div className="alert alert-error">{modalError}</div>}
          {modalSuccess && <div className="alert alert-success">{modalSuccess}</div>}

          <div className="form-group">
            <label htmlFor="store_name">Store Name</label>
            <input
              id="store_name"
              type="text"
              className="form-control"
              placeholder="e.g. Gourmet Burger Emporium"
              value={newStore.storeName}
              onChange={(e) => setNewStore(prev => ({ ...prev, storeName: e.target.value }))}
              required
            />
            <div className="form-helper">Min 3 characters, Max 100.</div>
          </div>

          <div className="form-group">
            <label htmlFor="store_email">Store/Owner Email</label>
            <input
              id="store_email"
              type="email"
              className="form-control"
              placeholder="e.g. owner@burgeremporium.com"
              value={newStore.storeEmail}
              onChange={(e) => setNewStore(prev => ({ ...prev, storeEmail: e.target.value }))}
              required
            />
            <div className="form-helper">This will also be the login email for the Store Owner.</div>
          </div>

          <div className="form-group">
            <label htmlFor="store_address">Store Address</label>
            <textarea
              id="store_address"
              className="form-control"
              rows="2"
              placeholder="e.g. 555 Gourmet Boulevard, Food Court, San Francisco, CA"
              value={newStore.storeAddress}
              onChange={(e) => setNewStore(prev => ({ ...prev, storeAddress: e.target.value }))}
              required
            ></textarea>
            <div className="form-helper">Max 400 characters.</div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="owner_password">Owner Password</label>
            <input
              id="owner_password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={newStore.ownerPassword}
              onChange={(e) => setNewStore(prev => ({ ...prev, ownerPassword: e.target.value }))}
              required
            />
            <div className="form-helper">8-16 characters, 1 uppercase, 1 special character. Set for owner login.</div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddStoreOpen(false)} disabled={modalLoading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={modalLoading}>
              {modalLoading ? 'Creating...' : 'Create Store & Owner'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
