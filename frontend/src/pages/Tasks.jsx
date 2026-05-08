import { useState, useEffect, useCallback } from 'react'
import { getTasks, createTask, updateTask, deleteTask } from '../api/tasks'
import Modal from '../components/Modal'

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  dueDate: '',
}

const STATUS_MAP = {
  TODO: 'badge badge-todo',
  IN_PROGRESS: 'badge badge-in-progress',
  DONE: 'badge badge-done',
}

const PRIORITY_MAP = {
  HIGH: 'badge badge-high',
  MEDIUM: 'badge badge-medium',
  LOW: 'badge badge-low',
}

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterPriority, setFilterPriority] = useState('ALL')
  const [successMsg, setSuccessMsg] = useState('')

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await getTasks()
      setTasks(data)
    } catch {
      /* handled by interceptor */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const showSuccess = (msg) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const openCreate = () => {
    setEditingTask(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (task) => {
    setEditingTask(task)
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate || '',
    })
    setFormError('')
    setShowModal(true)
  }

  const handleFormChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setFormError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('Title is required')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, dueDate: form.dueDate || null }
      if (editingTask) {
        await updateTask(editingTask.id, payload)
        showSuccess('Task updated successfully!')
      } else {
        await createTask(payload)
        showSuccess('Task created successfully!')
      }
      setShowModal(false)
      fetchTasks()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save task')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    setDeletingId(id)
    try {
      await deleteTask(id)
      setTasks(prev => prev.filter(t => t.id !== id))
      showSuccess('Task deleted.')
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete task')
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus
    const matchPriority = filterPriority === 'ALL' || t.priority === filterPriority
    return matchSearch && matchStatus && matchPriority
  })

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <p className="page-subtitle">Manage and track your tasks</p>
      </div>

      {successMsg && (
        <div className="alert alert-success">✅ {successMsg}</div>
      )}

      <div className="toolbar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            id="task-search"
            className="search-input"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          id="filter-status"
          className="form-select"
          style={{ width: 'auto', padding: '9px 14px' }}
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <select
          id="filter-priority"
          className="form-select"
          style={{ width: 'auto', padding: '9px 14px' }}
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value)}
        >
          <option value="ALL">All Priority</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <div className="toolbar-right">
          <button id="create-task-btn" className="btn btn-primary" onClick={openCreate}>
            + New Task
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <span className="table-title">
            {filtered.length} task{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="loading-center">
            <div className="spinner"></div> Loading tasks...
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🗂️</div>
            <div className="empty-state-title">No tasks found</div>
            <div className="empty-state-text">
              {search || filterStatus !== 'ALL' || filterPriority !== 'ALL'
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </div>
            {!search && filterStatus === 'ALL' && filterPriority === 'ALL' && (
              <button className="btn btn-primary" onClick={openCreate}>+ Create Task</button>
            )}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Owner</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <tr key={task.id}>
                  <td className="task-title-cell">
                    <div className="task-title-text">{task.title}</div>
                    {task.description && (
                      <div className="task-desc">{task.description}</div>
                    )}
                  </td>
                  <td>
                    <span className={STATUS_MAP[task.status] || 'badge'}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={PRIORITY_MAP[task.priority] || 'badge'}>
                      {task.priority}
                    </span>
                  </td>
                  <td>{task.dueDate || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{task.ownerUsername}</td>
                  <td>
                    <div className="action-btns">
                      <button
                        id={`edit-task-${task.id}`}
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => openEdit(task)}
                        title="Edit task"
                      >✏️</button>
                      <button
                        id={`delete-task-${task.id}`}
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => handleDelete(task.id)}
                        disabled={deletingId === task.id}
                        title="Delete task"
                      >
                        {deletingId === task.id ? <span className="spinner" style={{ width: 14, height: 14 }}></span> : '🗑️'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <Modal
          title={editingTask ? 'Edit Task' : 'Create New Task'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button
                id="save-task-btn"
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? <><span className="spinner"></span> Saving...</> : (editingTask ? 'Update Task' : 'Create Task')}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} noValidate>
            {formError && <div className="alert alert-error">⚠️ {formError}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="task-title">Title *</label>
              <input
                id="task-title"
                className="form-input"
                name="title"
                placeholder="What needs to be done?"
                value={form.title}
                onChange={handleFormChange}
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                className="form-textarea"
                name="description"
                placeholder="Optional details..."
                value={form.description}
                onChange={handleFormChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  className="form-select"
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  className="form-select"
                  name="priority"
                  value={form.priority}
                  onChange={handleFormChange}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                className="form-input"
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleFormChange}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
