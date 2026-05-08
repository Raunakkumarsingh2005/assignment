import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/tasks', icon: '✅', label: 'My Tasks' },
]

const adminItems = [
  { to: '/admin', icon: '👑', label: 'Admin Panel' },
]

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <div className="navbar-logo-icon">⚡</div>
        <div>
          <div className="navbar-logo-text">Primetrade</div>
          <div className="navbar-logo-sub">Task Manager</div>
        </div>
      </div>

      <div className="nav-section-label">Main</div>
      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="nav-item-icon">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}

      {isAdmin() && (
        <>
          <div className="nav-section-label">Admin</div>
          {adminItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-item-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </>
      )}

      <div className="navbar-footer">
        {user && (
          <div className="user-chip">
            <div className="user-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <div className="user-name">{user.username}</div>
              <div className="user-role">{user.role}</div>
            </div>
          </div>
        )}
        <button className="btn-logout" onClick={handleLogout}>
          <span>🚪</span> Sign Out
        </button>
      </div>
    </nav>
  )
}
