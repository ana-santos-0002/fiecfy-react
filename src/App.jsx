import Sidebar from "./components/Sidebar"
import Player from "./components/Player"
import Header from "./components/Header"
import ProfileBadge from "./components/ProfileBadge"
import PlaylistGrid from "./components/PlaylistGrid"


/*
function App() {
  return (
    <> 
<div className="h-screen bg-black text-white flex flex-col">
  {/*Os componentes serão chamados abaixo*/

  /*  <Sidebar />
  <ProfileBadge />
}
<div>

  <Header />
  <main>
    <h2>Boa tarde!</h2>
    <p>Seus álbuns serão exibidos aqui!</p>
  </main>
</div>

<ProfileBadge />

<Sidebar />


<Player />

<PlaylistGrid />


</div>
    </>

  )
}

export default App  /*Deixa visível a função anterios */

//outra forma de exportar:
/*
<> - fragment
<ana> - componente 
*/


function App () {
  return (
    <>
    
    <div className="h-screen bg-black text-white flex flex-col">
      {/*Os componentes serão chamados abaixo */}

      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 bg-zinc-900 rounded-lg m-2 p-6 overflow-y-auto">
          <h2 className="text-2xl font-bold mb-6">Boa tarde!</h2>
          <p className="text-zinc-400">Seus álbuns serão exibidos aqui!</p>
          <Header className="sticky top-0 z-10 bg-zinc-900/90 p-4 flex item-center justi">

          </Header>
          <Player />

          <ProfileBadge />
          <PlaylistGrid />

        <Sidebar />
        </main>
      </div>

    </div>
    
    </>
  )
}

export default App