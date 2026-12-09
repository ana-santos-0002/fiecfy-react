import { useEffect } from 'react'
import { usePlayer } from '../context/PlayerContext'
import styles from './Player.module.css'

function formatTime(value) {
  const seconds = Number.isFinite(value) ? Math.floor(value) : 0
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function Player() {
  const { audioRef, currentSong, isPlaying, currentTime, duration, audioError, setIsPlaying, setCurrentTime, setDuration, setAudioError, togglePlay } = usePlayer()

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentSong) return
    if (!currentSong.audio_url) {
      audio.removeAttribute('src')
      audio.load()
      setIsPlaying(false)
      setAudioError('Esta música não possui arquivo de áudio cadastrado no servidor.')
      return
    }
    audio.src = currentSong.audio_url
    audio.load()
    audio.play().then(() => { setIsPlaying(true); setAudioError('') }).catch(() => {
      setIsPlaying(false)
      setAudioError('O navegador não conseguiu carregar o áudio. Confira se o arquivo existe no Storage público.')
    })
  }, [currentSong, audioRef, setAudioError, setIsPlaying])

  const seek = (event) => {
    const nextTime = Number(event.target.value)
    if (audioRef.current) audioRef.current.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 px-3 py-3 backdrop-blur sm:px-6">
      <audio ref={audioRef} className={styles.audio} preload="metadata" onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)} onEnded={() => setIsPlaying(false)} onError={() => { if (currentSong?.audio_url) { setIsPlaying(false); setAudioError('Falha ao acessar o arquivo de áudio.') } }} />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[1fr_2fr_1fr]">
        <div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{currentSong?.title || 'Escolha uma música'}</p><p className="truncate text-xs text-zinc-500">{currentSong ? (currentSong.artist || currentSong.album?.artist?.name || 'Artista não informado') : 'O player aparecerá aqui'}</p></div>
        <div className="flex items-center gap-3 sm:flex-col sm:gap-1"><button type="button" onClick={togglePlay} disabled={!currentSong} aria-label={isPlaying ? 'Pausar' : 'Reproduzir'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-lg text-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40">{isPlaying ? 'Ⅱ' : '▶'}</button><div className="hidden w-full items-center gap-2 sm:flex"><span className="w-9 text-right text-[10px] tabular-nums text-zinc-500">{formatTime(currentTime)}</span><input aria-label="Progresso da música" className={styles.progress} type="range" min="0" max={duration || 0} step="1" value={Math.min(currentTime, duration || 0)} onChange={seek} disabled={!duration} /><span className="w-9 text-[10px] tabular-nums text-zinc-500">{formatTime(duration)}</span></div></div>
        <p className="hidden truncate text-right text-xs text-zinc-500 sm:block">{audioError || (currentSong?.audio_url ? 'Áudio disponível' : currentSong ? 'Sem arquivo de áudio' : 'Fiecfy')}</p>
      </div>
      {audioError && <p role="status" className="mx-auto mt-2 max-w-7xl text-center text-xs text-amber-400 sm:hidden">{audioError}</p>}
    </footer>
  )
}
