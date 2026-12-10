import { useEffect, useRef, useState } from 'react'
import { loadSpotifyIframeApi } from '../services/spotifyService'
import { usePlayer } from '../context/PlayerContext'

export default function SpotifyPlayerEmbed({ song }) {
  const elementRef = useRef(null)
  const controllerRef = useRef(null)
  const loadedTrackRef = useRef('')
  const latestSongRef = useRef(song)
  const [controllerReady, setControllerReady] = useState(false)
  const {
    registerSpotifyController, onSpotifyPlayback, setAudioError, setIsLoading,
    setIsPlaying, setCurrentTime, setDuration,
  } = usePlayer()

  useEffect(() => {
    latestSongRef.current = song
  }, [song])

  useEffect(() => {
    let active = true
    let controller

    loadSpotifyIframeApi().then((iframeApi) => {
      if (!active || !elementRef.current) return
      iframeApi.createController(elementRef.current, {
        uri: `spotify:track:${latestSongRef.current.spotifyId}`,
        width: '100%',
        height: 152,
        theme: 'dark',
      }, (embedController) => {
        if (!active) {
          embedController.destroy()
          return
        }
        controller = embedController
        controllerRef.current = embedController
        loadedTrackRef.current = latestSongRef.current.spotifyId
        registerSpotifyController(embedController)
        embedController.addListener('playback_update', onSpotifyPlayback)
        embedController.addListener('playback_started', () => {
          setIsLoading(false)
          setIsPlaying(true)
          setAudioError('')
        })
        embedController.addListener('ready', () => {
          setIsLoading(false)
          try {
            const playResult = embedController.play()
            playResult?.catch?.(() => setAudioError('Toque em reproduzir no player oficial do Spotify.'))
          } catch {
            setAudioError('Toque em reproduzir no player oficial do Spotify.')
          }
        })
        setControllerReady(true)
      })
    }).catch((error) => {
      if (!active) return
      setIsLoading(false)
      setIsPlaying(false)
      setAudioError(error.message || 'Não foi possível iniciar o player oficial do Spotify.')
    })

    return () => {
      active = false
      if (controller) {
        controller.pause()
        controller.destroy()
      }
      controllerRef.current = null
      loadedTrackRef.current = ''
      registerSpotifyController(null)
    }
  }, [onSpotifyPlayback, registerSpotifyController, setAudioError, setIsLoading, setIsPlaying])

  useEffect(() => {
    const controller = controllerRef.current
    if (!controllerReady || !controller || loadedTrackRef.current === song.spotifyId) return

    setCurrentTime(0)
    setDuration(0)
    setIsPlaying(false)
    setIsLoading(true)
    loadedTrackRef.current = song.spotifyId
    try {
      controller.loadUri(`spotify:track:${song.spotifyId}`)
      const playResult = controller.play()
      playResult?.catch?.(() => setAudioError('Toque em reproduzir no player oficial do Spotify.'))
    } catch {
      setIsLoading(false)
      setAudioError('Não foi possível carregar esta faixa no Spotify.')
    }
  }, [controllerReady, setAudioError, setCurrentTime, setDuration, setIsLoading, setIsPlaying, song.spotifyId])

  return <div ref={elementRef} className="spotify-player-embed w-full min-w-[280px]" aria-label={`Player oficial do Spotify: ${song.title}`} />
}
