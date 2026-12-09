import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import { PlayerProvider } from './context/PlayerContext'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'

export default function App() {
  return <BrowserRouter><AuthProvider><PlayerProvider><Routes><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route element={<ProtectedRoute />}><Route path="/" element={<Home />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes><Toaster theme="dark" position="top-right" richColors /></PlayerProvider></AuthProvider></BrowserRouter>
}
