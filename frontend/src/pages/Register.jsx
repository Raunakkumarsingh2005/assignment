import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'

// Password rules — each returns true if the rule is satisfied
const PASSWORD_RULES = [
  { id: 'length',    label: 'At least 8 characters',       test: (p) => p.length >= 8 },
  { id: 'upper',     label: 'One uppercase letter (A-Z)',   test: (p) => /[A-Z]/.test(p) },
  { id: 'lower',     label: 'One lowercase letter (a-z)',   test: (p) => /[a-z]/.test(p) },
  { id: 'digit',     label: 'One number (0-9)',             test: (p) => /\d/.test(p) },
  { id: 'special',   label: 'One special character (@$!%*?&_ etc.)', test: (p) => /[@$!%*?&_#^()\-+=]/.test(p) },
]

function getStrength(password) {
  if (!password) return { score: 0, label: '', color: '' }
  const passed = PASSWORD_RULES.filter(r => r.test(password)).length
  if (passed <= 1) return { score: 1, label: 'Weak',   color: '#ef4444' }
  if (passed === 2) return { score: 2, label: 'Fair',   color: '#f59e0b' }
  if (passed === 3) return { score: 3, label: 'Good',   color: '#3b82f6' }
  if (passed === 4) return { score: 4, label: 'Strong', color: '#10b981' }
  return             { score: 5, label: 'Very Strong', color: '#10b981' }
}

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const strength = useMemo(() => getStrength(form.password), [form.password])
  const passedRules = useMemo(() => PASSWORD_RULES.filter(r => r.test(form.password)), [form.password])

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
    setApiError('')
  }

  const validate = () => {
    const newErrors = {}
    if (!form.username || form.username.length < 3)
      newErrors.username = 'Username must be at least 3 characters'
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = 'Valid email is required'
    if (passedRules.length < PASSWORD_RULES.length) {
      const failed = PASSWORD_RULES.filter(r => !r.test(form.password))
      newErrors.password = `Password missing: ${failed.map(r => r.label.toLowerCase()).join(', ')}`
    }
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }
    setLoading(true)
    try {
      const { data } = await registerApi(form)
      login(data)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.details?.[0] || 'Registration failed'
      setApiError(msg)
    } finally {
      setLoading(false)
    }
  }

  const isPasswordFocused = form.password.length > 0

  return (
    <div className="auth-wrapper">
      <div className="auth-bg-blob auth-bg-blob-1"></div>
      <div className="auth-bg-blob auth-bg-blob-2"></div>

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">⚡</div>
          <span className="auth-logo-text">Primetrade</span>
        </div>

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join the task management platform</p>

        {apiError && (
          <div className="alert alert-error" role="alert">⚠️ {apiError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-username">Username</label>
            <input
              id="reg-username"
              className="form-input"
              type="text"
              name="username"
              placeholder="johndoe"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
            />
            {errors.username && <div className="form-error">⚠️ {errors.username}</div>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {errors.email && <div className="form-error">⚠️ {errors.email}</div>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', fontSize: 16, padding: 4
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {/* Strength bar */}
            {isPasswordFocused && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: 4,
                        borderRadius: 2,
                        background: i <= strength.score ? strength.color : 'var(--border)',
                        transition: 'background 0.3s ease',
                      }}
                    />
                  ))}
                </div>
                {strength.label && (
                  <div style={{ fontSize: 12, fontWeight: 600, color: strength.color, marginBottom: 10 }}>
                    Strength: {strength.label}
                  </div>
                )}

                {/* Rules checklist */}
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}>
                  {PASSWORD_RULES.map(rule => {
                    const ok = rule.test(form.password)
                    return (
                      <div key={rule.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12,
                        color: ok ? '#10b981' : 'var(--text-muted)',
                        transition: 'color 0.2s ease',
                      }}>
                        <span style={{ fontSize: 14, flexShrink: 0 }}>{ok ? '✅' : '○'}</span>
                        {rule.label}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {errors.password && <div className="form-error" style={{ marginTop: 8 }}>⚠️ {errors.password}</div>}
          </div>

          <button
            id="register-submit"
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '13px', marginTop: 4 }}
            disabled={loading}
          >
            {loading ? <><span className="spinner"></span> Creating account...</> : 'Create Account →'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
