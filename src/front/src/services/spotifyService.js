const spotifyTracks = [
  {
    spotifyId: '6E2IlhIZDuSM2YKa1YcLSa',
    title: 'Happy Xmas (War Is Over)',
    artist: 'John Lennon, Yoko Ono, The Plastic Ono Band e Harlem Community Choir',
    albumTitle: 'More Christmas',
  },
  {
    spotifyId: '3a1lNhkSLSkpJE4MSHpDu9',
    title: 'Congratulations',
    artist: 'Post Malone, Quavo',
    albumTitle: 'Stoney',
  },
  {
    spotifyId: '5MAFti3FgLqPgwn5nip342',
    title: 'Garota de Ipanema - Ao Vivo',
    artist: 'Tom Jobim e Vinicius de Moraes',
    albumTitle: 'Tom Canta Vinicius',
  },
]

export const spotifyService = {
  async catalog() {
    return Promise.all(spotifyTracks.map(async (track) => {
      const spotifyUrl = `https://open.spotify.com/track/${track.spotifyId}`
      const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`)
      if (!response.ok) throw new Error(`Spotify n\u00e3o carregou a capa de \u201c${track.title}\u201d (HTTP ${response.status}).`)

      const embedData = await response.json()
      if (embedData.provider_name !== 'Spotify' || !embedData.thumbnail_url?.startsWith('https://')) {
        throw new Error(`Spotify n\u00e3o retornou uma capa v\u00e1lida para \u201c${track.title}\u201d.`)
      }

      return {
        ...track,
        id: `spotify:${track.spotifyId}`,
        spotifyUrl,
        coverUrl: embedData.thumbnail_url,
        title: embedData.title || track.title,
      }
    }))
  },
}

let iframeApiPromise

export function loadSpotifyIframeApi() {
  if (window.SpotifyIframeApi) return Promise.resolve(window.SpotifyIframeApi)
  if (iframeApiPromise) return iframeApiPromise

  iframeApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.onerror = () => {
      iframeApiPromise = null
      reject(new Error('N\u00e3o foi poss\u00edvel carregar o player oficial do Spotify.'))
    }
    window.onSpotifyIframeApiReady = resolve
    document.body.appendChild(script)
  })

  return iframeApiPromise
}
