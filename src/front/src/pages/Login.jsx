import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e sua senha.')
      return
    }
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/', { replace: true })
    } catch (loginError) {
      setError(loginError.message || 'Não foi possível entrar. Confira suas credenciais.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="login-heading">
      <Link to="/login" className="auth-brand" aria-label="Fiecfy">fiecfy<span>.</span></Link>
      <h1 id="login-heading">Entre na sua conta</h1>
      <p className="auth-subtitle">Sua música está esperando por você.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seuemail@exemplo.com" /></div>
        <div className="auth-field"><label htmlFor="password">Senha</label><div className="password-input"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" /><button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{showPassword ? <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></> : <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a14.8 14.8 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.3 10.3 0 0 0 4.2-.9" /></>}</svg></button></div></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting || loading} className="auth-submit">{submitting ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="auth-footer">Não possui uma conta? <Link to="/register">Cadastre-se</Link></p>
    </section>
  </main>
}
