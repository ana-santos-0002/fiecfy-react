import { Outlet } from 'react-router-dom'
import Player from './Player'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import { usePlayer } from '../context/PlayerContext'

export default function AppLayout() {
  const { currentSong } = usePlayer()
  return (
    <div className="app-shell min-h-screen text-white">
      <Sidebar />
      <div className="app-main min-w-0">
        <TopBar />
        <main className={`content-scroll min-h-[calc(100vh-5rem)] pb-36${currentSong?.spotifyId ? ' spotify-player-active' : ''}`}>
          <Outlet />
        </main>
      </div>
      <Player />
    </div>
  )
}
