import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import MusicCard from '../components/MusicCard'
import PlaylistCard from '../components/PlaylistCard'
import { musicService } from '../services/musicService'
import { playlistService } from '../services/playlistService'

const emptyResults = { songs: [], artists: [], albums: [], playlists: [] }

export default function Search() {
  const [query, setQuery] = useState('')
  const [resultState, setResultState] = useState({ term: '', results: emptyResults })
  const [pendingTerm, setPendingTerm] = useState('')
  const [errorState, setErrorState] = useState({ term: '', message: '' })
  const [retryKey, setRetryKey] = useState(0)
  const term = query.trim()

  useEffect(() => {
    let active = true
    const timeout = window.setTimeout(async () => {
      if (!term) {
        setResultState({ term: '', results: emptyResults })
        setPendingTerm('')
        setErrorState({ term: '', message: '' })
        return
      }
      setPendingTerm(term)
      setErrorState({ term, message: '' })
      try {
        const [songs, artists, albums, playlists] = await Promise.all([
          musicService.searchSongs(term), musicService.searchArtists(term),
          musicService.searchAlbums(term), playlistService.search(term),
        ])
        if (active) setResultState({ term, results: { songs, artists, albums, playlists } })
      } catch (searchError) {
        if (active) setErrorState({ term, message: searchError.message || 'Não foi possível buscar no catálogo.' })
      } finally {
        if (active) setPendingTerm((current) => current === term ? '' : current)
      }
    }, 300)
    return () => { active = false; window.clearTimeout(timeout) }
  }, [term, retryKey])

  const results = resultState.term === term ? resultState.results : emptyResults
  const loading = Boolean(term && (pendingTerm === term || resultState.term !== term && errorState.term !== term))
  const error = errorState.term === term ? errorState.message : ''
  const hasResults = results.songs.length || results.artists.length || results.albums.length || results.playlists.length

  return <div className="page-content">
    <section className="welcome-section compact-welcome"><p className="eyebrow">Descubra algo novo</p><h1>Buscar</h1><label className="search-field"><span aria-hidden="true">⌕</span><input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Músicas, artistas, álbuns ou playlists" aria-label="Buscar músicas, artistas, álbuns ou playlists" /></label></section>
    {loading && <p className="inline-status" role="status">Buscando no catálogo…</p>}
    {error && <EmptyState title="A busca falhou" description={error} actionLabel="Tentar novamente" onAction={() => setRetryKey((current) => current + 1)} />}
    {!loading && !error && term && !hasResults && resultState.term === term && <EmptyState title="Nenhum resultado" description="Tente outro nome de música, artista, álbum ou playlist." />}
    {!!results.songs.length && <section className="content-section"><div className="section-heading"><div><h2>Músicas</h2></div></div><div className="music-grid">{results.songs.map((song) => <MusicCard key={song.id} song={song} songs={results.songs} />)}</div></section>}
    {!!results.playlists.length && <section className="content-section"><div className="section-heading"><div><h2>Playlists</h2></div></div><div className="playlist-grid">{results.playlists.map((playlist) => <PlaylistCard key={playlist.id} playlist={playlist} />)}</div></section>}
    {!!results.artists.length && <section className="content-section"><div className="section-heading"><div><h2>Artistas</h2></div></div><div className="entity-grid">{results.artists.map((artist) => <Link to={`/artist/${artist.id}`} className="entity-card" key={artist.id}><span className="artist-avatar">{artist.name.slice(0, 1)}</span><strong>{artist.name}</strong><small>Artista</small></Link>)}</div></section>}
    {!!results.albums.length && <section className="content-section"><div className="section-heading"><div><h2>Álbuns</h2></div></div><div className="entity-grid">{results.albums.map((album) => <Link to={`/album/${album.id}`} className="entity-card" key={album.id}><span className="entity-cover">{album.cover_image_url ? <img src={album.cover_image_url} alt={`Capa de ${album.title}`} /> : '♫'}</span><strong>{album.title}</strong><small>{album.artist?.name || 'Artista não informado'}</small></Link>)}</div></section>}
    {!term && <EmptyState title="O que você quer ouvir?" description="Digite um nome para buscar músicas, artistas, álbuns e suas playlists." />}
  </div>
}
