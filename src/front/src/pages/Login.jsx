import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      toast.success('Login realizado com sucesso!')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(error.message || 'Não foi possível entrar. Confira suas credenciais.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_top,_#14532d_0%,_#09090b_48%)] px-4 py-10"><section className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/90 p-8 shadow-2xl"><div className="mb-8 text-center"><p className="text-4xl font-black tracking-tight">fiecfy<span className="text-green-500">.</span></p><h1 className="mt-4 text-2xl font-bold text-white">Entre na sua conta</h1><p className="mt-2 text-sm text-zinc-400">Acesse suas músicas e playlists.</p></div><form onSubmit={handleSubmit} className="space-y-5"><div><label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">E-mail</label><input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-green-500" placeholder="seuemail@exemplo.com" /></div><div><label htmlFor="password" className="mb-2 block text-sm font-medium text-zinc-300">Senha</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-green-500" placeholder="Sua senha" /></div><button type="submit" disabled={submitting} className="w-full rounded-full bg-green-500 px-5 py-3 font-bold text-black transition hover:bg-green-400 disabled:cursor-wait disabled:opacity-60">{submitting ? 'Entrando...' : 'Entrar'}</button></form><p className="mt-6 text-center text-sm text-zinc-400">Não tem uma conta? <Link to="/register" className="font-semibold text-green-500 transition hover:text-green-400">Cadastre-se</Link></p></section></main>
}
