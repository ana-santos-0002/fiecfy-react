import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext'

export default function PlaylistCard({ playlist }) {
  const { playSong } = usePlayer()
  const cover = playlist.songs?.[0]?.album?.cover_image_url
  const songs = playlist.songs || []
  return (
    <article className="playlist-card group">
      <Link to={`/playlist/${playlist.id}`} className="playlist-card-link">
        <span className="playlist-cover">{cover ? <img src={cover} alt={`Capa de ${playlist.name}`} loading="lazy" /> : <span aria-hidden="true">♫</span>}</span>
        <span className="playlist-card-copy"><strong>{playlist.name}</strong><small>{songs.length} {songs.length === 1 ? 'música' : 'músicas'}</small></span>
      </Link>
      <button type="button" className="card-play" aria-label={`Reproduzir ${playlist.name}`} disabled={!songs.length} onClick={() => songs.length && playSong(songs[0], songs)}>▶</button>
    </article>
  )
}
