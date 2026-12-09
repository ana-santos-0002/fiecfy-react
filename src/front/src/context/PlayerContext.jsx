import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audioError, setAudioError] = useState('')

  const playSong = useCallback((song) => {
    setAudioError('')
    setCurrentTime(0)
    setCurrentSong(song)
    setIsPlaying(Boolean(song?.audio_url))
  }, [])

  const togglePlay = useCallback(async () => {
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
  }, [currentSong])

  const value = useMemo(() => ({
    audioRef, currentSong, isPlaying, currentTime, duration, audioError,
    setIsPlaying, setCurrentTime, setDuration, setAudioError, playSong, togglePlay,
  }), [currentSong, isPlaying, currentTime, duration, audioError, playSong, togglePlay])

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) throw new Error('usePlayer deve ser utilizado dentro de PlayerProvider.')
  return context
}
