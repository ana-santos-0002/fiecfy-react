import { usePlayer } from '../context/PlayerContext'

function formatDuration(value) {
  const seconds = Number(value || 0)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function SongList({ songs, emptyTitle = 'Nenhuma música nesta playlist', emptyDescription = 'Os arquivos e as músicas desta categoria ainda precisam ser cadastrados no catálogo.' }) {
  const { playSong, currentSong, isPlaying } = usePlayer()
  if (!songs?.length) return <div className="rounded-xl border border-dashed border-zinc-700 px-5 py-9 text-center"><p className="font-semibold text-zinc-200">{emptyTitle}</p><p className="mt-2 text-sm text-zinc-500">{emptyDescription}</p></div>
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      {songs.map((song, index) => {
        const active = Number(currentSong?.id) === Number(song.id)
        return <div key={song.id} className="grid grid-cols-[28px_minmax(0,1fr)_60px] items-center gap-3 border-b border-zinc-800/80 px-3 py-3 last:border-0 hover:bg-zinc-800/60 sm:grid-cols-[36px_minmax(0,1fr)_90px]">
          <span className="text-center text-sm text-zinc-500">{active && isPlaying ? '♫' : index + 1}</span>
          <button type="button" onClick={() => playSong(song)} className="min-w-0 text-left"><span className={`block truncate text-sm font-medium ${active ? 'text-green-400' : 'text-white'}`}>{song.title}</span><span className="block truncate text-xs text-zinc-500">{song.artist || song.album?.artist?.name || 'Artista não informado'}</span></button>
          <span className="text-right text-xs tabular-nums text-zinc-500">{song.duration_formatted || formatDuration(song.duration_seconds)}</span>
        </div>
      })}
    </div>
  )
}
