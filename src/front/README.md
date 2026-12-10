# Fiecfy frontend

Aplicação React + Vite integrada à API Laravel em `../back`.

## Requisitos

- Node.js 20.19+ ou 22.12+.
- PHP 8.2+ e Composer para a API.
- MySQL configurado no ambiente local do backend.

## Desenvolvimento local

1. Na pasta `src/front`, copie `.env.example` para `.env` e ajuste `VITE_API_PROXY_TARGET` se a API não estiver em `http://127.0.0.1:8000`. Reinicie o Vite depois de alterar esse arquivo, pois o proxy é definido na inicialização.
2. Instale as dependências e inicie o Laravel em um terminal:

   ```powershell
   cd src/back
   composer install
   php artisan serve
   ```

3. Em outro terminal, inicie o frontend:

   ```powershell
   cd src/front
   npm install
   npm run dev
   ```

O Vite encaminha `/api` ao host definido por `VITE_API_PROXY_TARGET`. Para deploy, configure `VITE_API_URL` com a URL completa da API, incluindo `/api`, e configure a origem do frontend em `CORS_ALLOWED_ORIGINS` no Laravel.

## Funcionalidades integradas

- Login, cadastro, validação do token em `/me` e logout com Sanctum Bearer Token.
- Rotas protegidas para início, busca, biblioteca, playlists, artistas e álbuns.
- Playlists e catálogo lidos da API; a inicialização não cria nem altera registros.
- Busca paginada de músicas, artistas, álbuns e playlists do usuário.
- Músicas curtidas mantidas em localStorage por usuário e sincronizadas entre as páginas deste navegador. O backend atual não possui persistência de curtidas.
- Player HTML5 global com fila, reprodução, pausa, faixa anterior/próxima, progresso e volume.
- O player só tenta reproduzir arquivos com uma URL retornada pela API. Faixas sem arquivo disponível permanecem selecionáveis e mostram o estado correspondente.

## Dados e arquivos de mídia

As playlists são privadas por usuário segundo as rotas existentes. A API atual não define descrição ou capa de playlist; a interface mostra o nome, a contagem real de faixas e uma capa derivada do primeiro álbum quando existe. Sem capa cadastrada, usa uma arte neutra.

As capas e os arquivos de áudio usam os URLs expostos pelos recursos Laravel. Para arquivos locais, configure o disco público e o link de `public/storage`; em hospedagem com armazenamento efêmero, configure um disco persistente compatível. Nenhum áudio ou playlist é inventado pelo frontend.

## Verificações

```powershell
npm run lint
npm run build
```
