import { useState, useEffect, useCallback } from 'react'
import { getUsers, deleteUser } from '../api/users'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [search, setSearch] = useState('')

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await getUsers()
      setUsers(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const showSuccess = (msg) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const handleDelete = async (id, username) => {
    if (username === 'admin') {
      alert('Cannot delete the default admin account.')
      return
    }
    if (!window.confirm(`Delete user "${username}"? This will also delete all their tasks.`)) return
    setDeletingId(id)
    try {
      await deleteUser(id)
      setUsers(prev => prev.filter(u => u.id !== id))
      showSuccess(`User "${username}" deleted.`)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user')
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">Manage all registered users</p>
      </div>

      {successMsg && <div className="alert alert-success">✅ {successMsg}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div>
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{loading ? '—' : users.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">👑</div>
          <div>
            <div className="stat-label">Admins</div>
            <div className="stat-value">{loading ? '—' : users.filter(u => u.role === 'ADMIN').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">👤</div>
          <div>
            <div className="stat-label">Regular Users</div>
            <div className="stat-value">{loading ? '—' : users.filter(u => u.role === 'USER').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">📋</div>
          <div>
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{loading ? '—' : users.reduce((acc, u) => acc + (u.taskCount || 0), 0)}</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            id="user-search"
            className="search-input"
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <span className="table-title">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="loading-center">
            <div className="spinner"></div> Loading users...
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No users found</div>
            <div className="empty-state-text">Try adjusting your search</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Tasks</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>#{user.id}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, flexShrink: 0
                      }}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      {user.username}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                      {user.role === 'ADMIN' ? '👑' : '👤'} {user.role}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{user.taskCount || 0}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <button
                      id={`delete-user-${user.id}`}
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(user.id, user.username)}
                      disabled={deletingId === user.id || user.username === 'admin'}
                      title={user.username === 'admin' ? 'Cannot delete admin' : 'Delete user'}
                    >
                      {deletingId === user.id ? <span className="spinner" style={{ width: 14, height: 14 }}></span> : '🗑️ Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
