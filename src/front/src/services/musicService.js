import { apiRequest, fetchAllPages } from './api'

export const musicService = {
  songs: () => fetchAllPages('/songs'),
  artists: () => fetchAllPages('/artists'),
  albums: () => fetchAllPages('/albums'),
  searchSongs: (query) => fetchAllPages(`/songs?q=${encodeURIComponent(query)}`),
  searchArtists: (query) => fetchAllPages(`/artists?q=${encodeURIComponent(query)}`),
  searchAlbums: (query) => fetchAllPages(`/albums?q=${encodeURIComponent(query)}`),
  album: (id) => apiRequest(`/albums/${id}`),
  artist: (id) => apiRequest(`/artists/${id}`),
}

export { apiRequest }
