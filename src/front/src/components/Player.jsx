import { useEffect } from 'react'
import { usePlayer } from '../context/PlayerContext'
import SpotifyPlayerEmbed from './SpotifyPlayerEmbed'

function formatTime(value) {
  const seconds = Number.isFinite(value) ? Math.floor(value) : 0
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function Player() {
  const {
    audioRef, currentSong, isPlaying, currentTime, duration, audioError,
    isLoading, volume, queue, setIsPlaying, setCurrentTime, setDuration,
    setAudioError, setIsLoading, togglePlay, playIndex, onCanPlay, seek,
    changeVolume,
  } = usePlayer()

  const isSpotifyTrack = Boolean(currentSong?.spotifyId)
  const artist = currentSong?.artist || currentSong?.album?.artist?.name || 'Artista não informado'
  const cover = currentSong?.coverUrl || currentSong?.album?.cover_image_url

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [audioRef, volume])

  return (
    <>
      <audio
        ref={audioRef}
        src={!isSpotifyTrack ? currentSong?.audio_url || undefined : undefined}
        preload="metadata"
        onLoadStart={() => { if (currentSong?.audio_url) setIsLoading(true) }}
        onLoadedMetadata={(event) => { if (!isSpotifyTrack) setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0) }}
        onTimeUpdate={(event) => { if (!isSpotifyTrack) setCurrentTime(event.currentTarget.currentTime) }}
        onCanPlay={() => { if (!isSpotifyTrack) onCanPlay() }}
        onWaiting={() => { if (!isSpotifyTrack) setIsLoading(true) }}
        onPlaying={() => { if (!isSpotifyTrack) { setIsLoading(false); setIsPlaying(true) } }}
        onPause={() => { if (!isSpotifyTrack) setIsPlaying(false) }}
        onEnded={() => { if (!isSpotifyTrack) { if (queue.length > 1) playIndex(1); else setIsPlaying(false) } }}
        onError={() => {
          if (!currentSong?.audio_url || isSpotifyTrack) return
          setIsLoading(false)
          setIsPlaying(false)
          setAudioError('Não foi possível carregar este arquivo de áudio. Confira se o arquivo existe e está acessível.')
        }}
      />
      <footer className="player-footer fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 px-3 py-3 text-white shadow-2xl backdrop-blur sm:px-6">
        <div className={`mx-auto grid max-w-7xl items-center gap-x-4 gap-y-2 ${isSpotifyTrack ? 'grid-cols-1 md:grid-cols-[minmax(180px,1fr)_minmax(280px,2fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(180px,1fr)_minmax(240px,1.5fr)_minmax(140px,1fr)]'}`}>
          <div className="flex min-w-0 items-center gap-3">
            {cover ? <img src={cover} alt={`Capa do álbum de ${currentSong?.title || 'música'}`} className="h-12 w-12 rounded object-cover" /> : <div aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded bg-zinc-800 text-green-400">♫</div>}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{currentSong?.title || 'Escolha uma música'}</p>
              <p className="truncate text-xs text-zinc-400">{currentSong ? artist : 'Sua reprodução aparecerá aqui'}</p>
            </div>
          </div>
          {isSpotifyTrack ? (
            <SpotifyPlayerEmbed song={currentSong} />
          ) : (
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-5">
                <button type="button" aria-label="Faixa anterior" disabled={!currentSong} onClick={() => playIndex(-1)} className="text-lg text-zinc-300 hover:text-white disabled:opacity-40">|◀</button>
                <button type="button" aria-label={isPlaying ? 'Pausar' : 'Reproduzir'} disabled={!currentSong} onClick={togglePlay} className="grid h-9 w-9 place-items-center rounded-full bg-white text-black hover:scale-105 disabled:opacity-40">{isLoading ? <span className="animate-pulse">…</span> : isPlaying ? 'Ⅱ' : '▶'}</button>
                <button type="button" aria-label="Próxima faixa" disabled={!currentSong} onClick={() => playIndex(1)} className="text-lg text-zinc-300 hover:text-white disabled:opacity-40">▶|</button>
              </div>
              <div className="flex w-full items-center gap-2 text-[10px] tabular-nums text-zinc-400">
                <span>{formatTime(currentTime)}</span>
                <input aria-label="Posição da reprodução" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={(event) => seek(Number(event.target.value))} disabled={!duration} className="h-1 min-w-0 flex-1 cursor-pointer accent-green-500 disabled:cursor-not-allowed" />
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          )}
          {isSpotifyTrack ? (
            <div className="flex items-center justify-center gap-4 md:justify-end">
              <button type="button" aria-label="Faixa anterior" disabled={queue.length < 2} onClick={() => playIndex(-1)} className="text-lg text-zinc-300 hover:text-white disabled:opacity-40">|◀</button>
              <button type="button" aria-label="Próxima faixa" disabled={queue.length < 2} onClick={() => playIndex(1)} className="text-lg text-zinc-300 hover:text-white disabled:opacity-40">▶|</button>
            </div>
          ) : (
            <div className="col-span-2 flex items-center justify-center gap-2 md:col-span-1 md:justify-end">
              <label htmlFor="player-volume" className="text-xs text-zinc-400">Volume</label>
              <input id="player-volume" aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => changeVolume(event.target.value)} className="h-1 w-24 cursor-pointer accent-green-500" />
            </div>
          )}
        </div>
        {audioError && <p role="status" className="mx-auto mt-2 max-w-7xl text-center text-xs text-amber-300">{audioError}</p>}
      </footer>
    </>
  )
}
