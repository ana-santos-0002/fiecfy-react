import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import SongList from '../components/SongList'
import { musicService } from '../services/musicService'

export default function CatalogDetails({ kind }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [entity, setEntity] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const request = kind === 'album' ? musicService.album(id) : musicService.artist(id)
    request.then((response) => {
      if (!active) return
      setEntity(response?.data || response)
      setError('')
      setLoadedId(id)
    }).catch((loadError) => {
      if (!active) return
      setError(loadError.message || 'Não foi possível carregar este item.')
      setLoadedId(id)
    })
    return () => { active = false }
  }, [id, kind])

  const songs = useMemo(() => {
    if (!entity) return []
    if (kind === 'album') return (entity.songs || []).map((song) => ({ ...song, artist: entity.artist?.name, album: entity }))
    return (entity.albums || []).flatMap((album) => (album.songs || []).map((song) => ({ ...song, artist: entity.name, album: { ...album, artist: entity } })))
  }, [entity, kind])

  if (loadedId !== id) return <div className="page-content"><div className="detail-skeleton" /></div>
  if (error) return <div className="page-content"><EmptyState title="Conteúdo indisponível" description={error} actionLabel="Voltar à busca" onAction={() => navigate('/buscar')} /></div>
  if (!entity) return null

  const title = kind === 'album' ? entity.title : entity.name
  const artistLabel = kind === 'album' ? entity.artist?.name : 'Artista'
  const cover = kind === 'album' ? entity.cover_image_url : entity.profile_pic_url
  return <div className="playlist-page">
    <Link to="/buscar" className="back-link">‹ Voltar à busca</Link>
    <section className="playlist-hero">
      <div className={`playlist-hero-art${kind === 'artist' ? ' artist-hero-art' : ''}`}>{cover ? <img src={cover} alt={kind === 'album' ? `Capa de ${title}` : title} /> : <span aria-hidden="true">♫</span>}</div>
      <div className="playlist-hero-copy"><p className="eyebrow">{kind === 'album' ? 'Álbum' : 'Artista'}</p><h1>{title}</h1><p>{artistLabel} · {songs.length} {songs.length === 1 ? 'música' : 'músicas'}</p></div>
    </section>
    <section className="track-section"><div className="track-heading"><span>#</span><span>Título</span><span>Álbum</span><span aria-label="Duração">◷</span></div><SongList songs={songs} emptyTitle="Nenhuma música disponível" emptyDescription="As faixas cadastradas para este item aparecerão aqui." showAlbum /></section>
  </div>
}
