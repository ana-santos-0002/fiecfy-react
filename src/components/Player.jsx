//criando uma função (componente)

function Player(){
return (
    <footer>
        <div>
            <h3>Nome da música</h3>
            <p>Nome do Artista</p>
        </div>
        <div>
            {/*nossos botões serão estáticos por enquanto!*/}
            <button>Play</button>
            <button>Pause</button>
        </div>
    </footer>
)
}

export default Player