import { apiRequest, fetchAllPages } from './api'

export const musicService = {
  songs: () => fetchAllPages('/songs'),
  artists: () => fetchAllPages('/artists'),
  albums: () => fetchAllPages('/albums'),
}

export { apiRequest }
