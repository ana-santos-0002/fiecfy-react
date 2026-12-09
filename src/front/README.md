# Fiecfy — Front-end integrado

Front-end React + Vite + Tailwind CSS integrado à API Laravel existente.

## Requisitos

- Node.js compatível com Vite 8 (Node 20.19+ ou 22.12+).
- Backend Laravel em execução e banco de dados configurado.
- Usuário já cadastrado no backend para realizar login.

## Configuração

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Confira o arquivo `.env` na raiz do frontend:

   ```env
   VITE_API_URL=http://127.0.0.1:8000/api
   ```

   Em produção, configure `VITE_API_URL` no ambiente de build da Vercel/Netlify para apontar à URL pública da API, incluindo `/api`.

3. Inicie o backend Laravel na porta configurada. No projeto Laravel:

   ```bash
   php artisan serve
   ```

   O arquivo recebido já contém `public/storage` como uma pasta comum (com `.gitignore`), não como link simbólico. Confira o conteúdo antes de removê-la. Se ela ainda contiver somente o `.gitignore`, no CMD do Windows execute `rmdir /s /q public\storage` e depois `php artisan storage:link`. Esse procedimento operacional permite que os arquivos do disco público sejam acessados pelo navegador; não altera o código do backend. Se a pasta já contiver arquivos enviados, não a remova: faça backup e configure o link com cuidado.

4. Inicie o frontend:

   ```bash
   npm run dev
   ```

5. Entre com um usuário existente no backend.

## Integração implementada

- Login `POST /api/auth/login`, token Bearer Sanctum salvo no LocalStorage.
- Validação da sessão `GET /api/me` e logout `POST /api/auth/logout`.
- Catálogo paginado: `GET /api/songs`, `GET /api/artists` e `GET /api/albums`.
- Playlists do usuário: `GET /api/playlists`.
- Criação das três playlists iniciais, se ainda não existirem: `POST /api/playlists`.
- Associação de músicas já cadastradas que correspondam à categoria: `POST /api/playlists/{id}/songs`.
- Player HTML5 com `<audio>`, `useRef`, Play/Pause e progresso.

## Playlists iniciais

O front-end mantém somente estas três playlists na interface:

- **Estudar** — músicas identificadas nos metadados como lo-fi, chill, study, ambient ou relax.
- **MPB** — músicas identificadas como MPB, bossa nova, samba ou música popular brasileira.
- **Instrumental** — músicas identificadas como instrumentais, trilhas de anime/OST, Chainsaw Man ou com títulos como “In the Ocean” e “In the Sea”.

As playlists são privadas por usuário porque esse é o comportamento já implementado pelo backend. Ao entrar pela primeira vez, o frontend cria as três playlists para a conta e associa faixas existentes que correspondam aos metadados. Não remove playlists antigas do banco nem altera dados do usuário.

## Áudios e catálogo

O backend recebido contém músicas de exemplo principalmente de Rock e Pop. Não foram encontrados registros MPB/lo-fi/trilhas instrumentais compatíveis com as três playlists, nem arquivos MP3 na pasta `storage/app/public`. Por isso, as playlists serão criadas, mas podem aparecer vazias até que as músicas e os arquivos de áudio correspondentes sejam cadastrados no backend.

O player reproduz somente quando a API retorna `audio_url` válido e o arquivo está acessível pelo Storage público. O front-end não baixa nem redistribui músicas protegidas por direitos autorais. Utilize arquivos próprios ou licenciados.

O cadastro administrativo/upload não foi adicionado à interface, pois está fora do escopo solicitado. O backend já possui endpoints protegidos de artistas, álbuns e músicas; os arquivos de áudio podem ser enviados pelo endpoint de músicas existente, respeitando os campos exigidos pelo `SongRequest`.

## Observações

- O backend não foi modificado.
- `.env` está no `.gitignore`; mantenha somente `.env.example` no GitHub e configure a variável no ambiente de hospedagem.
- `node_modules` e `dist` não devem ser versionados.
- Execute `npm run build` antes do deploy.
