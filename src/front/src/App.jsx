import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import { LikesProvider } from './context/LikesContext'
import { PlayerProvider } from './context/PlayerContext'
import ProtectedRoute from './routes/ProtectedRoute'
import AppLayout from './components/AppLayout'
import Home from './pages/Home'
import CatalogDetails from './pages/CatalogDetails'
import Library from './pages/Library'
import Login from './pages/Login'
import PlaylistDetails from './pages/PlaylistDetails'
import Register from './pages/Register'
import Search from './pages/Search'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LikesProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<PlayerProvider><AppLayout /></PlayerProvider>}>
                  <Route path="/" element={<Home />} />
                  <Route path="/buscar" element={<Search />} />
                  <Route path="/biblioteca" element={<Library />} />
                  <Route path="/playlist/:id" element={<PlaylistDetails />} />
                  <Route path="/album/:id" element={<CatalogDetails kind="album" />} />
                  <Route path="/artist/:id" element={<CatalogDetails kind="artist" />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster theme="dark" position="top-right" richColors />
        </LikesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
