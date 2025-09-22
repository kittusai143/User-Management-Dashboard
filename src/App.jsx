import React, { useEffect, useState, useMemo } from 'react';
import * as api from './api';
import UserTable from './components/UserTable';
import UserForm from './components/UserForm';
import "./components/styles.css"

// Helper: stable id for newly created items (since JSONPlaceholder returns id = 11..)
let localIdCounter = 1000;
function makeLocalId() { return `local-${++localIdCounter}`; }

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ firstName: '', lastName: '', email: '', department: '' });
  const [sortBy, setSortBy] = useState({ field: 'id', dir: 'asc' });

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.fetchUsers();
      setUsers(data);
    } catch (e) {
      setError(e.message || 'Failed to load users');
    } finally { setLoading(false); }
  }

  function openAdd() {
    setEditUser(null);
    setFormOpen(true);
  }

  function openEdit(user) {
    setEditUser(user);
    setFormOpen(true);
  }

  async function doSave(form) {
    setError('');
    // if editing
    if (editUser) {
      const payload = { id: editUser.id, name: `${form.firstName} ${form.lastName}`, email: form.email, company: { name: form.department } };
      try {
        await api.updateUser(editUser.id, payload);
        setUsers(u => u.map(x => x.id === editUser.id ? { ...x, ...form } : x));
        setFormOpen(false);
      } catch (e) { setError(e.message || 'Failed to update'); }
      return;
    }

    // adding
    const payload = { name: `${form.firstName} ${form.lastName}`, email: form.email, company: { name: form.department } };
    try {
      const res = await api.addUser(payload);
      // JSONPlaceholder will return a simulated object with id; but it's okay.
      const newUser = { id: res.id || makeLocalId(), ...form, _localId: res.id ? null : makeLocalId() };
      setUsers(u => [newUser, ...u]);
      setFormOpen(false);
    } catch (e) { setError(e.message || 'Failed to add'); }
  }

  async function doDelete(user) {
    if (!window.confirm(`Delete user ${user.firstName} ${user.lastName}?`)) return;
    setError('');
    try {
      await api.deleteUser(user.id);
      setUsers(u => u.filter(x => x.id !== user.id));
    } catch (e) { setError(e.message || 'Failed to delete'); }
  }

  function applyFiltersAndSearch(list) {
    const q = search.trim().toLowerCase();
    return list.filter(u => {
      if (q) {
        const hay = `${u.firstName} ${u.lastName} ${u.email} ${u.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.firstName && !u.firstName.toLowerCase().includes(filters.firstName.toLowerCase())) return false;
      if (filters.lastName && !u.lastName.toLowerCase().includes(filters.lastName.toLowerCase())) return false;
      if (filters.email && !u.email.toLowerCase().includes(filters.email.toLowerCase())) return false;
      if (filters.department && !u.department.toLowerCase().includes(filters.department.toLowerCase())) return false;
      return true;
    });
  }

  const processed = useMemo(() => {
    let list = applyFiltersAndSearch(users);
    // sort
    const f = sortBy.field; const dir = sortBy.dir === 'asc' ? 1 : -1;
    list = [...list].sort((a,b) => {
      const va = (a[f] ?? '').toString().toLowerCase();
      const vb = (b[f] ?? '').toString().toLowerCase();
      if (va < vb) return -1 * dir; if (va > vb) return 1 * dir; return 0;
    });
    return list;
  }, [users, search, filters, sortBy]);

  // pagination
  const total = processed.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [totalPages]);
  const pageItems = processed.slice((page-1)*pageSize, page*pageSize);

  function handleSort(field) {
    setSortBy(s => {
      if (s.field === field) return { field, dir: s.dir === 'asc' ? 'desc' : 'asc' };
      return { field, dir: 'asc' };
    });
  }

  return (
    <div className="app">
      <div className="header">
        <h2>User Management Dashboard</h2>
        <div className="controls">
          <div className="toolbar">
            <input className="search" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <button className="btn" onClick={() => setFilterOpen(true)}>Filter</button>
            <button className="btn primary" onClick={openAdd}>Add User</button>
          </div>
        </div>
      </div>

      {error && <div style={{ color: 'white', background: '#c33', padding:8, borderRadius:6, marginBottom:10 }}>{error}</div>}
      {loading ? <div>Loading...</div> : (
        <>
          <UserTable users={pageItems} onEdit={openEdit} onDelete={doDelete} onSort={handleSort} sortBy={sortBy} />
          <div className="pager">
            <div>Showing {pageItems.length} of {total}</div>
            <div style={{marginLeft:'auto', display:'flex', gap:8}}>
              <button className="btn" onClick={() => setPage(1)} disabled={page===1}>First</button>
              <button className="btn" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}>Prev</button>
              <div style={{display:'flex', alignItems:'center', gap:8}}>
                <span>Page</span>
                <input style={{width:48, textAlign:'center'}} value={page} onChange={e => { const v = Number(e.target.value)||1; setPage(v); }} />
                <span>of {totalPages}</span>
              </div>
              <button className="btn" onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}>Next</button>
              <button className="btn" onClick={() => setPage(totalPages)} disabled={page===totalPages}>Last</button>
            </div>
          </div>
        </>
      )}

      {isFormOpen && (
        <div className="filter-modal">
          <div className="filter-panel">
            <h3>{editUser ? 'Edit User' : 'Add User'}</h3>
            <UserForm initial={editUser} onCancel={() => setFormOpen(false)} onSave={doSave} />
          </div>
        </div>
      )}

      {filterOpen && (
        <div className="filter-modal">
          <div className="filter-panel">
            <h3>Filters</h3>
            <div className="form-row">
              <label>First Name</label>
              <input value={filters.firstName} onChange={e => setFilters(f => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div className="form-row">
              <label>Last Name</label>
              <input value={filters.lastName} onChange={e => setFilters(f => ({ ...f, lastName: e.target.value }))} />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input value={filters.email} onChange={e => setFilters(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="form-row">
              <label>Department</label>
              <input value={filters.department} onChange={e => setFilters(f => ({ ...f, department: e.target.value }))} />
            </div>
            <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
              <button className="btn" onClick={() => { setFilters({ firstName:'', lastName:'', email:'', department:'' }); }}>Clear</button>
              <button className="btn primary" onClick={() => { setFilterOpen(false); setPage(1); }}>Apply</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
