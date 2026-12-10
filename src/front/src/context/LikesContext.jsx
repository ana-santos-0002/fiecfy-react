import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const LikesContext = createContext(null)

function storageKey(userId) {
  return `fiecfy_likes_${userId}`
}

function normalizeId(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) return value
  return null
}

function readLikes(userId) {
  if (!userId) return []
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(userId)) || '[]')
    return Array.isArray(value) ? value.map(normalizeId).filter((id) => id !== null) : []
  } catch {
    return []
  }
}

export function LikesProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [likesState, setLikesState] = useState(() => ({ userId, ids: readLikes(userId) }))
  const likedIds = likesState.userId === userId ? likesState.ids : readLikes(userId)

  useEffect(() => {
    if (userId && likesState.userId === userId) localStorage.setItem(storageKey(userId), JSON.stringify(likesState.ids))
  }, [likesState, userId])

  useEffect(() => {
    function syncStorage(event) {
      if (event.key === storageKey(userId)) setLikesState({ userId, ids: readLikes(userId) })
    }
    if (!userId) return undefined
    window.addEventListener('storage', syncStorage)
    return () => window.removeEventListener('storage', syncStorage)
  }, [userId])

  const isLiked = useCallback((songId) => {
    const id = normalizeId(songId)
    return id !== null && likedIds.includes(id)
  }, [likedIds])
  const toggleLike = useCallback((songId) => {
    const id = normalizeId(songId)
    if (id === null) return
    setLikesState((current) => {
      const ids = current.userId === userId ? current.ids : readLikes(userId)
      return { userId, ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] }
    })
  }, [userId])
  const value = useMemo(() => ({ likedIds, isLiked, toggleLike }), [likedIds, isLiked, toggleLike])

  return <LikesContext.Provider value={value}>{children}</LikesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLikes() {
  const context = useContext(LikesContext)
  if (!context) throw new Error('useLikes deve ser utilizado dentro de LikesProvider.')
  return context
}
