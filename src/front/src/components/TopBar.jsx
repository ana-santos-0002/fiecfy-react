import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

export default function TopBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = (user?.name || user?.email || '?').trim().slice(0, 1).toUpperCase()

  async function handleLogout() {
    try {
      await logout()
    } catch {
      toast.error('A sessão local foi encerrada, mas o servidor não confirmou o logout.')
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <header className="topbar sticky top-0 z-20 flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Voltar" onClick={() => navigate(-1)} className="nav-round">‹</button>
        <button type="button" aria-label="Avançar" onClick={() => navigate(1)} className="nav-round">›</button>
        <Link to="/buscar" className="top-search hidden sm:flex">⌕<span>O que você quer ouvir?</span></Link>
      </div>
      <div className="relative flex items-center gap-3">
        <span className="hidden max-w-40 truncate text-sm font-semibold sm:inline">{user?.name || user?.email}</span>
        <button type="button" aria-label="Abrir menu da conta" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="avatar-button">{initials}</button>
        {menuOpen && <div className="account-menu"><p className="truncate border-b border-white/10 px-3 py-2 text-xs text-zinc-400">{user?.email}</p><button type="button" onClick={handleLogout}>Sair da conta</button></div>}
      </div>
    </header>
  )
}
