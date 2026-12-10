import { usePlayer } from '../context/PlayerContext'
import { useLikes } from '../context/LikesContext'
import EmptyState from './EmptyState'

function formatDuration(value) {
  const seconds = Number(value || 0)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function SongList({ songs, emptyTitle = 'Nenhuma música nesta playlist', emptyDescription = 'As músicas desta playlist aparecerão aqui.', showAlbum = false }) {
  const { playSong, currentSong, isPlaying } = usePlayer()
  const { isLiked, toggleLike } = useLikes()
  if (!songs?.length) return <EmptyState title={emptyTitle} description={emptyDescription} />
  return <div className="track-list">
    {songs.map((song, index) => {
      const active = Number(currentSong?.id) === Number(song.id)
      const cover = song.album?.cover_image_url
      return <div key={song.id} className={`track-row${active ? ' current' : ''}`}>
        <span className="track-position">{active && isPlaying ? '♫' : index + 1}</span>
        <div className="track-title-cell">
          <button type="button" className="track-title-button" onClick={() => playSong(song, songs)} aria-label={`Reproduzir ${song.title}`}>
            {cover ? <img src={cover} alt="" loading="lazy" /> : <span className="mini-cover" aria-hidden="true">♫</span>}
            <span><strong>{song.title}</strong><small>{song.artist || song.album?.artist?.name || 'Artista não informado'}</small></span>
          </button>
        </div>
        {showAlbum && <span className="track-album">{song.album?.title || '—'}</span>}
        <div className="track-actions"><button type="button" className={`like-button${isLiked(song.id) ? ' liked' : ''}`} aria-label={isLiked(song.id) ? `Descurtir ${song.title}` : `Curtir ${song.title}`} aria-pressed={isLiked(song.id)} onClick={() => toggleLike(song.id)}>{isLiked(song.id) ? '♥' : '♡'}</button><span className="track-duration">{song.duration_formatted || formatDuration(song.duration_seconds)}</span></div>
      </div>
    })}
  </div>
}
