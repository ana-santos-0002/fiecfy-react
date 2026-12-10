import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import MusicCard from '../components/MusicCard'
import PlaylistCard from '../components/PlaylistCard'
import { useAuth } from '../context/AuthContext'
import { PlaylistSkeleton } from '../components/Skeleton'
import { playlistService } from '../services/playlistService'
import { spotifyService } from '../services/spotifyService'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function Home() {
  const { user } = useAuth()
  const [songs, setSongs] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [loadingPlaylists, setLoadingPlaylists] = useState(true)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [playlistError, setPlaylistError] = useState('')
  const [catalogError, setCatalogError] = useState('')

  useEffect(() => {
    let active = true
    playlistService.list().then((playlistData) => {
      if (active) setPlaylists(playlistData)
    }).catch((loadError) => {
      if (active) setPlaylistError(loadError.message || 'Não foi possível carregar suas playlists agora.')
    }).finally(() => { if (active) setLoadingPlaylists(false) })
    spotifyService.catalog().then((trackData) => {
      if (active) setSongs(trackData)
    }).catch((loadError) => {
      if (active) setCatalogError(loadError.message || 'Não foi possível carregar o catálogo do Spotify agora.')
    }).finally(() => { if (active) setLoadingCatalog(false) })
    return () => { active = false }
  }, [])

  function retryPlaylists() {
    setLoadingPlaylists(true)
    setPlaylistError('')
    playlistService.list().then(setPlaylists).catch((loadError) => {
      setPlaylistError(loadError.message || 'Não foi possível carregar suas playlists agora.')
    }).finally(() => setLoadingPlaylists(false))
  }

  function retryCatalog() {
    setLoadingCatalog(true)
    setCatalogError('')
    spotifyService.catalog().then(setSongs).catch((loadError) => {
      setCatalogError(loadError.message || 'Não foi possível carregar o catálogo do Spotify agora.')
    }).finally(() => setLoadingCatalog(false))
  }

  return (
    <div className="page-content">
      <section className="welcome-section">
        <p className="eyebrow">Sua música começa aqui</p>
        <h1>{greeting()}, {user?.name?.split(' ')[0] || 'bem-vindo'}.</h1>
        <p>Encontre suas playlists e continue ouvindo o que você gosta.</p>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><h2>Suas playlists</h2><p>Suas coleções, sempre à mão.</p></div><Link to="/biblioteca" className="text-link">Ver biblioteca</Link></div>
        {loadingPlaylists ? <PlaylistSkeleton /> : playlistError ? <EmptyState title="Não foi possível carregar" description={playlistError} actionLabel="Tentar novamente" onAction={retryPlaylists} /> : playlists.length ? (
          <div className="playlist-grid">{playlists.map((playlist) => <PlaylistCard key={playlist.id} playlist={playlist} />)}</div>
        ) : <EmptyState title="Sua biblioteca começa por aqui" description="Você ainda não tem playlists. Quando criar uma playlist, ela aparecerá nesta seção." />}
      </section>

      <section className="content-section">
        <div className="section-heading"><div><h2>Catálogo de músicas</h2><p>Faixas disponíveis para ouvir.</p></div><Link to="/buscar" className="text-link">Explorar catálogo</Link></div>
        {loadingCatalog ? <div className="music-grid">{[0, 1, 2].map((item) => <div key={item} className="music-skeleton" />)}</div> : catalogError ? <EmptyState title="Catálogo Spotify indisponível" description={catalogError} actionLabel="Tentar novamente" onAction={retryCatalog} /> : (
          <div className="music-grid">{songs.map((song) => <MusicCard key={song.id} song={song} songs={songs} />)}</div>
        )}
      </section>
    </div>
  )
}
