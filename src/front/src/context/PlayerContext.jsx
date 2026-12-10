import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const PlayerContext = createContext(null)

function trackKey(song) {
  return song?.spotifyId ? `spotify:${song.spotifyId}` : String(song?.id ?? '')
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const spotifyControllerRef = useRef(null)
  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audioError, setAudioError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [queue, setQueue] = useState([])
  const [shouldAutoplay, setShouldAutoplay] = useState(false)

  const registerSpotifyController = useCallback((controller) => {
    spotifyControllerRef.current = controller
  }, [])

  const onSpotifyPlayback = useCallback((event) => {
    const data = event?.data || {}
    if (data.isBuffering !== undefined) setIsLoading(Boolean(data.isBuffering))
    if (data.isPaused !== undefined) setIsPlaying(!data.isPaused)
    if (Number.isFinite(data.position)) setCurrentTime(Math.max(0, data.position / 1000))
    if (Number.isFinite(data.duration) && data.duration > 0) setDuration(data.duration / 1000)
    if (data.isPaused === false) {
      audioRef.current?.pause()
      setAudioError('')
    }
  }, [])

  const playSong = useCallback((song, songs = []) => {
    const nextQueue = songs.length ? songs : [song]
    const isSpotifyTrack = Boolean(song?.spotifyId)
    const isCurrentTrack = trackKey(currentSong) === trackKey(song)

    setAudioError('')
    setCurrentTime(0)
    setDuration(0)
    setQueue(nextQueue)
    setCurrentSong(song)
    setIsPlaying(false)
    setIsLoading(Boolean(song?.audio_url || isSpotifyTrack))
    setShouldAutoplay(Boolean(song?.audio_url) && !isSpotifyTrack)

    if (isSpotifyTrack) {
      audioRef.current?.pause()
      if (isCurrentTrack && spotifyControllerRef.current) {
        try {
          spotifyControllerRef.current.restart()
          spotifyControllerRef.current.play()
        } catch {
          setIsLoading(false)
          setAudioError('Use o controle oficial do Spotify para iniciar esta faixa.')
        }
      }
      return
    }

    spotifyControllerRef.current?.pause()
    if (audioRef.current) audioRef.current.pause()
    if (!song?.audio_url) setAudioError('Esta música ainda não possui um arquivo de áudio disponível.')
  }, [currentSong])

  const togglePlay = useCallback(async () => {
    if (currentSong?.spotifyId) {
      const controller = spotifyControllerRef.current
      if (!controller) {
        setAudioError('Aguarde o player oficial do Spotify carregar.')
        return
      }
      try {
        if (isPlaying) controller.pause()
        else controller.play()
      } catch {
        setAudioError('Use os controles do player oficial do Spotify para reproduzir esta faixa.')
      }
      return
    }

    const audio = audioRef.current
    if (!audio || !currentSong?.audio_url) {
      setAudioError('Esta música ainda não possui um arquivo de áudio disponível.')
      setIsPlaying(false)
      return
    }
    if (audio.paused) {
      try { await audio.play(); setIsPlaying(true); setAudioError('') }
      catch { setIsPlaying(false); setAudioError('Não foi possível reproduzir este áudio. Verifique o arquivo e o acesso ao Storage.') }
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }, [currentSong, isPlaying])

  const playIndex = useCallback((offset) => {
    if (!queue.length) return
    const currentIndex = queue.findIndex((song) => trackKey(song) === trackKey(currentSong))
    const nextIndex = (currentIndex + offset + queue.length) % queue.length
    playSong(queue[nextIndex], queue)
  }, [currentSong, playSong, queue])

  const onCanPlay = useCallback(async () => {
    setIsLoading(false)
    if (!shouldAutoplay || !audioRef.current) return
    setShouldAutoplay(false)
    try {
      await audioRef.current.play()
      setIsPlaying(true)
      setAudioError('')
    } catch {
      setIsPlaying(false)
      setAudioError('O navegador não conseguiu iniciar este áudio. Tente novamente.')
    }
  }, [shouldAutoplay])

  const seek = useCallback((time) => {
    if (!Number.isFinite(time)) return
    if (currentSong?.spotifyId) {
      spotifyControllerRef.current?.seek(time)
    } else if (audioRef.current) {
      audioRef.current.currentTime = time
    }
    setCurrentTime(time)
  }, [currentSong])

  const changeVolume = useCallback((nextVolume) => {
    const normalized = Math.min(1, Math.max(0, Number(nextVolume)))
    setVolume(normalized)
    if (audioRef.current) audioRef.current.volume = normalized
  }, [])

  const value = useMemo(() => ({
    audioRef, currentSong, isPlaying, currentTime, duration, audioError, isLoading,
    volume, queue, shouldAutoplay, setIsPlaying, setCurrentTime, setDuration,
    setAudioError, setIsLoading, playSong, togglePlay, playIndex, onCanPlay,
    seek, changeVolume, registerSpotifyController, onSpotifyPlayback,
  }), [currentSong, isPlaying, currentTime, duration, audioError, isLoading,
    volume, queue, shouldAutoplay, playSong, togglePlay, playIndex, onCanPlay,
    seek, changeVolume, registerSpotifyController, onSpotifyPlayback])

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) throw new Error('usePlayer deve ser utilizado dentro de PlayerProvider.')
  return context
}
