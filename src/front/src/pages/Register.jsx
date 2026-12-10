import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password !== passwordConfirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password, passwordConfirmation)
      navigate('/', { replace: true })
    } catch (registerError) {
      setError(registerError.message || 'Não foi possível realizar o cadastro.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="register-heading">
      <Link to="/login" className="auth-brand" aria-label="Fiecfy">fiecfy<span>.</span></Link>
      <h1 id="register-heading">Crie sua conta</h1>
      <p className="auth-subtitle">Cadastre-se para acessar suas músicas e playlists.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field"><label htmlFor="name">Nome</label><input id="name" type="text" autoComplete="name" required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} placeholder="Seu nome" /></div>
        <div className="auth-field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seuemail@exemplo.com" /></div>
        <div className="auth-field"><label htmlFor="password">Senha</label><input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres" /></div>
        <div className="auth-field"><label htmlFor="password_confirmation">Confirme sua senha</label><input id="password_confirmation" type="password" autoComplete="new-password" required minLength={8} value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} placeholder="Digite a senha novamente" /></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting || loading} className="auth-submit">{submitting ? 'Cadastrando…' : 'Criar conta'}</button>
      </form>
      <p className="auth-footer">Já tem uma conta? <Link to="/login">Faça login</Link></p>
    </section>
  </main>
}
