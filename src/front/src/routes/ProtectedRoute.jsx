import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center bg-zinc-950 text-zinc-400">Verificando sessão...</div>
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}
