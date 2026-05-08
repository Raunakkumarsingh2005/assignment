import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getTasks } from '../api/tasks'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTasks()
      .then(res => setTasks(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === 'DONE').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    todo: tasks.filter(t => t.status === 'TODO').length,
  }

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const getStatusBadge = (status) => {
    const map = {
      TODO: 'badge badge-todo',
      IN_PROGRESS: 'badge badge-in-progress',
      DONE: 'badge badge-done',
    }
    return map[status] || 'badge'
  }

  const getPriorityBadge = (priority) => {
    const map = {
      HIGH: 'badge badge-high',
      MEDIUM: 'badge badge-medium',
      LOW: 'badge badge-low',
    }
    return map[priority] || 'badge'
  }

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const completionPct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0

  return (
    <div className="page-enter">
      <div className="welcome-banner">
        <div className="welcome-greeting">{greeting()} 👋</div>
        <div className="welcome-title">Hello, {user?.username}!</div>
        <div className="welcome-subtitle">
          You have <strong style={{ color: 'var(--accent-light)' }}>{stats.inProgress}</strong> task{stats.inProgress !== 1 ? 's' : ''} in progress
          {stats.total > 0 && ` · ${completionPct}% overall completion`}
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon purple">📋</div>
          <div>
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">🔥</div>
          <div>
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{loading ? '—' : stats.inProgress}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div>
            <div className="stat-label">Completed</div>
            <div className="stat-value">{loading ? '—' : stats.done}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">📌</div>
          <div>
            <div className="stat-label">To Do</div>
            <div className="stat-value">{loading ? '—' : stats.todo}</div>
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <span className="table-title">Recent Tasks</span>
          <Link to="/tasks" className="btn btn-secondary btn-sm">View All →</Link>
        </div>

        {loading ? (
          <div className="loading-center">
            <div className="spinner"></div> Loading tasks...
          </div>
        ) : recentTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No tasks yet</div>
            <div className="empty-state-text">Create your first task to get started</div>
            <Link to="/tasks" className="btn btn-primary">+ Create Task</Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.map(task => (
                <tr key={task.id}>
                  <td className="task-title-cell">
                    <div className="task-title-text">{task.title}</div>
                    {task.description && (
                      <div className="task-desc">{task.description}</div>
                    )}
                  </td>
                  <td>
                    <span className={getStatusBadge(task.status)}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={getPriorityBadge(task.priority)}>
                      {task.priority}
                    </span>
                  </td>
                  <td>{task.dueDate || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
