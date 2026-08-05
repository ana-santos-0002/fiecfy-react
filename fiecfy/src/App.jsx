import Sidebar from "./components/Sidebar"
import Player from "./components/Player"
import Cabecalho from "./components/cabecalho"
import ProfileBadge from "./components/ProfileBadge"
import Playlistcard from "./components/PlaylistCard"

function App() {
  return (
/*PARA QUE SERVE O FRAGMENT!? e por que quando tiro a tag Fragment e só deixo a tag h1 ele dá não dá erro*/
    <> 
<div className="h-screen bg-black text-white flex flex-col">
  {/*Os componentes serão chamados abaixo*/}

  {/**   <Sidebar />
  <ProfileBadge />
*/}
<div>

  <Cabecalho />
  <main>
    <h2>Boa tarde!</h2>
    <p>Seus álbuns serão exibidos aqui!</p>
  </main>
</div>



<Player />

<div className="albuns">

<Playlistcard />

<Playlistcard />

<Playlistcard />

<Playlistcard />


</div>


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
