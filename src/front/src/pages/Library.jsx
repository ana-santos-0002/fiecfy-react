import { useEffect, useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import MusicCard from '../components/MusicCard'
import PlaylistCard from '../components/PlaylistCard'
import { PlaylistSkeleton } from '../components/Skeleton'
import { useLikes } from '../context/LikesContext'
import { musicService } from '../services/musicService'
import { playlistService } from '../services/playlistService'

export default function Library() {
  const { likedIds } = useLikes()
  const [playlists, setPlaylists] = useState([])
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [playlistName, setPlaylistName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([playlistService.list(), musicService.songs()]).then(([userPlaylists, catalog]) => {
      if (!active) return
      setPlaylists(userPlaylists)
      setSongs(catalog)
    }).catch((loadError) => {
      if (active) setError(loadError.message || 'Não foi possível carregar sua biblioteca.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const likedSongs = useMemo(() => songs.filter((song) => likedIds.includes(Number(song.id))), [songs, likedIds])

  async function handleCreatePlaylist(event) {
    event.preventDefault()
    const name = playlistName.trim()
    if (!name || creating) return
    setCreating(true)
    setCreateError('')
    try {
      const response = await playlistService.create(name)
      const playlist = response?.data || response
      setPlaylists((current) => current.some((item) => Number(item.id) === Number(playlist.id)) ? current : [...current, playlist])
      window.dispatchEvent(new CustomEvent('fiecfy:playlist-created', { detail: playlist }))
      setPlaylistName('')
    } catch (createError) {
      setCreateError(createError.message || 'Não foi possível criar a playlist.')
    } finally {
      setCreating(false)
    }
  }

  return <div className="page-content">
    <section className="welcome-section compact-welcome"><p className="eyebrow">Sua coleção pessoal</p><h1>Sua biblioteca</h1><p>Playlists e músicas que você guardou.</p></section>
    {error ? <EmptyState title="Biblioteca indisponível" description={error} /> : <>
      <section className="content-section"><div className="section-heading"><div><h2>Playlists</h2><p>{playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}</p></div></div>
        <form className="create-playlist-form" onSubmit={handleCreatePlaylist}><label htmlFor="playlist-name" className="sr-only">Nome da nova playlist</label><input id="playlist-name" type="text" required maxLength={255} value={playlistName} onChange={(event) => setPlaylistName(event.target.value)} placeholder="Nome da playlist" /><button type="submit" disabled={creating || !playlistName.trim()}>{creating ? 'Criando…' : 'Criar playlist'}</button></form>{createError && <p className="auth-error" role="alert">{createError}</p>}
        {loading ? <PlaylistSkeleton /> : playlists.length ? <div className="playlist-grid">{playlists.map((playlist) => <PlaylistCard key={playlist.id} playlist={playlist} />)}</div> : <EmptyState title="Nenhuma playlist ainda" description="Suas playlists aparecerão aqui quando estiverem disponíveis na sua conta." />}
      </section>
      <section className="content-section"><div className="section-heading"><div><h2>Músicas curtidas</h2><p>Salvas neste dispositivo para sua conta.</p></div></div>
        {loading ? <div className="music-grid">{[0, 1, 2, 3].map((item) => <div key={item} className="music-skeleton" />)}</div> : likedSongs.length ? <div className="music-grid">{likedSongs.map((song) => <MusicCard key={song.id} song={song} songs={likedSongs} />)}</div> : <EmptyState title="Suas favoritas ficam aqui" description="Toque no coração de uma música para adicioná-la às músicas curtidas." />}
      </section>
    </>}
  </div>
}
