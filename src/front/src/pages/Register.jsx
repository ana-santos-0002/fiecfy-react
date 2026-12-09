import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    if (password !== passwordConfirmation) {
      toast.error('As senhas não coincidem.')
      return
    }

    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password, passwordConfirmation)
      toast.success('Cadastro realizado com sucesso!')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(error.message || 'Não foi possível realizar o cadastro.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = 'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-green-500'
  const labelClass = 'mb-2 block text-sm font-medium text-zinc-300'

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_top,_#14532d_0%,_#09090b_48%)] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/90 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <p className="text-4xl font-black tracking-tight">fiecfy<span className="text-green-500">.</span></p>
          <h1 className="mt-4 text-2xl font-bold text-white">Crie sua conta</h1>
          <p className="mt-2 text-sm text-zinc-400">Cadastre-se para acessar suas músicas e playlists.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className={labelClass}>Nome</label>
            <input id="name" type="text" autoComplete="name" required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} placeholder="Seu nome" />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>E-mail</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} placeholder="seuemail@exemplo.com" />
          </div>
          <div>
            <label htmlFor="password" className={labelClass}>Senha</label>
            <input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} placeholder="Mínimo de 8 caracteres" />
          </div>
          <div>
            <label htmlFor="password_confirmation" className={labelClass}>Confirme sua senha</label>
            <input id="password_confirmation" type="password" autoComplete="new-password" required minLength={8} value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} className={inputClass} placeholder="Digite a senha novamente" />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-full bg-green-500 px-5 py-3 font-bold text-black transition hover:bg-green-400 disabled:cursor-wait disabled:opacity-60">{submitting ? 'Cadastrando...' : 'Criar conta'}</button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">Já tem uma conta? <Link to="/login" className="font-semibold text-green-500 transition hover:text-green-400">Faça login</Link></p>
      </section>
    </main>
  )
}
