import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import Sidebar from '../components/Sidebar'
import PlaylistCard from '../components/PlaylistCard'
import SongList from '../components/SongList'
import EmptyState from '../components/EmptyState'
import { PlaylistSkeleton, SongSkeleton } from '../components/Skeleton'
import Player from '../components/Player'
import { useAuth } from '../context/AuthContext'
import { musicService } from '../services/musicService'
import { ensureStarterPlaylists, STARTER_PLAYLISTS } from '../services/playlistService'

export default function Home() {
  const { user, logout } = useAuth()
  const [songs, setSongs] = useState([])
  const [artists, setArtists] = useState([])
  const [albums, setAlbums] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [selectedPlaylist, setSelectedPlaylist] = useState('Estudar')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [playlistError, setPlaylistError] = useState('')
  const [dataError, setDataError] = useState('')

  useEffect(() => {
    let active = true
    async function loadCatalog() {
      setLoading(true)
      setDataError('')
      setPlaylistError('')
      try {
        const [songData, artistData, albumData] = await Promise.all([
          musicService.songs(), musicService.artists(), musicService.albums(),
        ])
        if (!active) return
        setSongs(songData)
        setArtists(artistData)
        setAlbums(albumData)
        try {
          const userPlaylists = await ensureStarterPlaylists(songData)
          if (active) setPlaylists(userPlaylists)
        } catch (error) {
          if (active) {
            setPlaylistError(error.message || 'Não foi possível carregar as playlists.')
            toast.error('Não foi possível preparar as playlists.')
          }
        } finally {
          if (active) setLoading(false)
        }
      } catch (error) {
        if (active) {
          setDataError(error.message || 'Não foi possível carregar o catálogo.')
          toast.error('Erro ao carregar músicas, artistas ou álbuns.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadCatalog()
    return () => { active = false }
  }, [])

  const visiblePlaylists = useMemo(() => STARTER_PLAYLISTS.map((starter) => {
    const playlist = playlists.find((item) => item.name.toLocaleLowerCase('pt-BR') === starter.name.toLocaleLowerCase('pt-BR'))
    return { ...starter, ...(playlist || {}), songs: playlist?.songs || [] }
  }), [playlists])

  const activePlaylist = visiblePlaylists.find((item) => item.name === selectedPlaylist) || visiblePlaylists[0]
  const filteredSongs = useMemo(() => songs.filter((song) => `${song.title} ${song.artist || ''} ${song.album?.artist?.name || ''}`.toLowerCase().includes(search.toLowerCase())), [songs, search])

  async function handleLogout() {
    try { await logout(); toast.success('Você saiu da sua conta.') }
    catch { toast.error('Não foi possível encerrar a sessão no servidor. A sessão local foi encerrada.') }
  }

  return <div className="min-h-screen bg-black pb-28 text-white md:flex"><Sidebar /><main className="mx-auto min-h-screen w-full max-w-7xl bg-zinc-950 px-4 pb-10 pt-5 sm:px-7 md:px-9">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4"><div className="md:hidden"><p className="text-2xl font-black">fiecfy<span className="text-green-500">.</span></p></div><div className="order-3 w-full md:order-1 md:max-w-md"><label htmlFor="search" className="sr-only">Buscar músicas</label><input id="search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar músicas no catálogo..." className="w-full rounded-full border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-green-500" /></div><div className="order-2 ml-auto flex items-center gap-3"><div className="text-right"><p className="max-w-36 truncate text-sm font-semibold">{user?.name || user?.email || 'Usuário'}</p><p className="text-xs text-zinc-500">Conectado</p></div><button type="button" onClick={handleLogout} className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-white hover:text-white">Sair</button></div></header>
    <section className="mb-10"><p className="text-sm font-medium text-green-400">Sua biblioteca musical</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Boa música, sem complicação.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">Escolha uma playlist e aproveite o catálogo disponível no Fiecfy.</p></section>
    <section className="mb-10"><div className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-bold">Playlists</h2><p className="mt-1 text-sm text-zinc-500">As três seleções do Fiecfy</p></div></div>{loading ? <PlaylistSkeleton /> : playlistError ? <EmptyState title="Não foi possível carregar as playlists" description={playlistError} /> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{visiblePlaylists.map((playlist) => <PlaylistCard key={playlist.name} playlist={playlist} selected={selectedPlaylist === playlist.name} onClick={() => setSelectedPlaylist(playlist.name)} />)}</div>}</section>
    <section className="mb-10"><div className="mb-4"><h2 className="text-xl font-bold">{activePlaylist?.name || 'Playlist'}</h2><p className="mt-1 text-sm text-zinc-500">{activePlaylist?.description}</p></div>{loading ? <SongSkeleton /> : <SongList songs={activePlaylist?.songs || []} emptyTitle={`A playlist ${selectedPlaylist} ainda está vazia`} emptyDescription="A API não encontrou músicas cadastradas com os metadados desta categoria. Cadastre arquivos de áudio e seus registros no backend para preencher esta seleção." />}</section>
    <section className="mb-10"><div className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-bold">Músicas disponíveis</h2><p className="mt-1 text-sm text-zinc-500">Catálogo carregado diretamente da API</p></div><span className="text-xs text-zinc-500">{filteredSongs.length} músicas</span></div>{loading ? <SongSkeleton /> : dataError ? <EmptyState title="Falha ao carregar o catálogo" description={dataError} /> : <SongList songs={filteredSongs} emptyTitle="Nenhuma música encontrada" emptyDescription="Tente outro termo de busca ou cadastre músicas no catálogo do backend." />}</section>
    <section className="grid gap-8 border-t border-zinc-800 pt-8 sm:grid-cols-2"><div><h2 className="mb-3 text-lg font-bold">Artistas</h2>{loading ? <div className="h-20 animate-pulse rounded-lg bg-zinc-800" /> : artists.length ? <div className="flex flex-wrap gap-2">{artists.slice(0, 12).map((artist) => <span key={artist.id} className="rounded-full bg-zinc-900 px-3 py-2 text-sm text-zinc-300">{artist.name}</span>)}</div> : <p className="text-sm text-zinc-500">Nenhum artista disponível.</p>}</div><div><h2 className="mb-3 text-lg font-bold">Álbuns</h2>{loading ? <div className="h-20 animate-pulse rounded-lg bg-zinc-800" /> : albums.length ? <div className="flex flex-wrap gap-2">{albums.slice(0, 12).map((album) => <span key={album.id} className="rounded-full bg-zinc-900 px-3 py-2 text-sm text-zinc-300">{album.title}</span>)}</div> : <p className="text-sm text-zinc-500">Nenhum álbum disponível.</p>}</div></section>
    </main><Player /></div>
}
