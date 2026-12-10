import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import SongList from '../components/SongList'
import { usePlayer } from '../context/PlayerContext'
import { playlistService } from '../services/playlistService'

export default function PlaylistDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { playSong } = usePlayer()
  const [playlist, setPlaylist] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    playlistService.show(id).then((response) => {
      if (active) {
        setPlaylist(response?.data || response)
        setError('')
        setLoadedId(id)
      }
    }).catch((loadError) => {
      if (active) {
        setError(loadError.message || 'Não foi possível carregar esta playlist.')
        setLoadedId(id)
      }
    })
    return () => { active = false }
  }, [id])

  const songs = playlist?.songs || []
  const cover = songs[0]?.album?.cover_image_url
  if (loadedId !== id) return <div className="page-content"><div className="detail-skeleton" /></div>
  if (error) return <div className="page-content"><EmptyState title="Playlist indisponível" description={error} actionLabel="Voltar à biblioteca" onAction={() => navigate('/biblioteca')} /></div>
  if (!playlist) return null

  return <div className="playlist-page">
    <Link to="/biblioteca" className="back-link">‹ Voltar à biblioteca</Link>
    <section className="playlist-hero">
      <div className="playlist-hero-art">{cover ? <img src={cover} alt={`Capa de ${playlist.name}`} /> : <span aria-hidden="true">♫</span>}</div>
      <div className="playlist-hero-copy"><p className="eyebrow">Playlist</p><h1>{playlist.name}</h1><p>{playlist.user?.name || 'Sua coleção pessoal'} · {songs.length} {songs.length === 1 ? 'música' : 'músicas'}</p></div>
    </section>
    <div className="playlist-controls"><button type="button" className="primary-play" disabled={!songs.length} onClick={() => songs.length && playSong(songs[0], songs)} aria-label="Reproduzir playlist">▶</button><span>Faixas da playlist</span></div>
    <section className="track-section"><div className="track-heading"><span>#</span><span>Título</span><span>Álbum</span><span aria-label="Duração">◷</span></div>
      {songs.length ? <SongList songs={songs} showAlbum /> : <EmptyState title="Esta playlist ainda está vazia" description="As músicas adicionadas a esta playlist aparecerão aqui." />}
    </section>
  </div>
}
