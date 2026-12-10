import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { playlistService } from '../services/playlistService'

const links = [
  { to: '/', label: 'Início', icon: '⌂', end: true },
  { to: '/buscar', label: 'Buscar', icon: '⌕' },
  { to: '/biblioteca', label: 'Sua biblioteca', icon: '▤' },
]

export default function Sidebar() {
  const [playlists, setPlaylists] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    playlistService.list().then((items) => {
      if (active) setPlaylists(items)
    }).catch((loadError) => {
      if (active) setError(loadError.message || 'Playlists indisponíveis.')
    })
    function addCreatedPlaylist(event) {
      const playlist = event.detail
      if (playlist?.id) setPlaylists((current) => current.some((item) => Number(item.id) === Number(playlist.id)) ? current : [...current, playlist])
    }
    window.addEventListener('fiecfy:playlist-created', addCreatedPlaylist)
    return () => { active = false; window.removeEventListener('fiecfy:playlist-created', addCreatedPlaylist) }
  }, [])

  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" aria-label="Fiecfy, início">fiecfy<span>.</span></NavLink>
      <nav aria-label="Navegação principal" className="sidebar-nav">
        {links.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <span aria-hidden="true">{icon}</span>{label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-library">
        <div className="sidebar-section-title"><span>Sua coleção</span><NavLink to="/biblioteca" aria-label="Abrir biblioteca">＋</NavLink></div>
        <NavLink to="/biblioteca?filtro=favoritas" className="sidebar-link liked-link"><span aria-hidden="true">♥</span>Músicas curtidas</NavLink>
        <div className="sidebar-playlists">
          {playlists.map((playlist) => <NavLink key={playlist.id} to={`/playlist/${playlist.id}`} className="sidebar-playlist">{playlist.name}</NavLink>)}
          {error && <p className="sidebar-playlist" role="status">{error}</p>}
        </div>
      </div>
      <p className="sidebar-footnote">Sua música, do seu jeito.</p>
    </aside>
  )
}
