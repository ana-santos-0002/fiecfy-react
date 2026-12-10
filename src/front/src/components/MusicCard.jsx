import { usePlayer } from '../context/PlayerContext'
import { useLikes } from '../context/LikesContext'

export default function MusicCard({ song, songs }) {
  const { playSong, currentSong } = usePlayer()
  const { isLiked, toggleLike } = useLikes()
  const cover = song.coverUrl || song.album?.cover_image_url
  const artist = song.artist || song.album?.artist?.name || 'Artista não informado'
  const active = song.spotifyId
    ? currentSong?.spotifyId === song.spotifyId
    : Number(currentSong?.id) === Number(song.id)

  return (
    <article className="music-card">
      <button type="button" className="music-card-art" aria-label={`Selecionar ${song.title}`} onClick={() => playSong(song, songs)}>
        {cover ? <img src={cover} alt={`Capa de ${song.albumTitle || song.album?.title || song.title}`} loading="lazy" /> : <span aria-hidden="true">♫</span>}
      </button>
      <div className="music-card-info">
        <button type="button" className={`music-title${active ? ' current' : ''}`} onClick={() => playSong(song, songs)}>{song.title}</button>
        <p>{artist}{song.spotifyUrl && <a className="spotify-source-link" href={song.spotifyUrl} target="_blank" rel="noreferrer">Spotify</a>}</p>
        <button type="button" className={`like-button${isLiked(song.id) ? ' liked' : ''}`} aria-label={isLiked(song.id) ? `Descurtir ${song.title}` : `Curtir ${song.title}`} aria-pressed={isLiked(song.id)} onClick={() => toggleLike(song.id)}>{isLiked(song.id) ? '♥' : '♡'}</button>
      </div>
    </article>
  )
}
