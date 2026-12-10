import { apiRequest, fetchAllPages } from './api'

export const playlistService = {
  list: () => fetchAllPages('/playlists'),
  search: (query) => fetchAllPages(`/playlists?q=${encodeURIComponent(query)}`),
  create: (name) => apiRequest('/playlists', { method: 'POST', body: JSON.stringify({ name }) }),
  addSong: (playlistId, songId) => apiRequest(`/playlists/${playlistId}/songs`, {
    method: 'POST',
    body: JSON.stringify({ song_id: songId }),
  }),
  show: (id) => apiRequest(`/playlists/${id}`),
}
