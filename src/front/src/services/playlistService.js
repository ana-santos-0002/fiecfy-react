import { apiRequest, fetchAllPages } from './api'

export const STARTER_PLAYLISTS = [
  { name: 'Estudar', description: 'Lo-fi e sons tranquilos para manter o foco.', kind: 'study' },
  { name: 'MPB', description: 'Música popular brasileira.', kind: 'mpb' },
  { name: 'Instrumental', description: 'Trilhas instrumentais de animes e outras atmosferas.', kind: 'instrumental' },
]

export const playlistService = {
  list: () => fetchAllPages('/playlists'),
  create: (name) => apiRequest('/playlists', { method: 'POST', body: JSON.stringify({ name }) }),
  addSong: (playlistId, songId) => apiRequest(`/playlists/${playlistId}/songs`, {
    method: 'POST',
    body: JSON.stringify({ song_id: songId }),
  }),
  show: (id) => apiRequest(`/playlists/${id}`),
}

function songText(song) {
  return [song.title, song.artist, song.genre, song.album?.title, song.album?.artist?.name, song.album?.artist?.genre]
    .filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function matchesPlaylist(song, kind) {
  const text = songText(song)
  if (kind === 'study') return /lo[ -]?fi|chill|study|ambient|relax|focus/.test(text)
  if (kind === 'mpb') return /\bmpb\b|bossa nova|samba|musica popular brasileira|brazilian popular music/.test(text)
  return /instrumental|anime|original soundtrack|\bost\b|chainsaw man|in the ocean|in the sea/.test(text)
}

// Cria somente as três playlists solicitadas para o usuário autenticado e associa
// músicas já existentes na API quando seus metadados identificam a categoria.
export async function ensureStarterPlaylists(songs) {
  const current = await playlistService.list()
  const result = [...current]

  for (const starter of STARTER_PLAYLISTS) {
    let playlist = result.find((item) => item.name.toLocaleLowerCase('pt-BR') === starter.name.toLocaleLowerCase('pt-BR'))
    if (!playlist) {
      const created = await playlistService.create(starter.name)
      playlist = created?.data || created
      result.push(playlist)
    }

    const alreadyInPlaylist = new Set((playlist.songs || []).map((song) => Number(song.id)))
    const eligibleSongs = songs.filter((song) => matchesPlaylist(song, starter.kind))
    for (const song of eligibleSongs) {
      if (!alreadyInPlaylist.has(Number(song.id))) {
        await playlistService.addSong(playlist.id, song.id)
      }
    }
  }

  return playlistService.list()
}
