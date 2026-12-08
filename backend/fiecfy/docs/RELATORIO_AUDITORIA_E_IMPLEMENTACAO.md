# Relatório — Auditoria e implementação do Back-End

## 1. Escopo e preservação

O trabalho foi realizado sobre uma cópia do projeto enviado. O ZIP original não foi alterado. A implementação manteve a estrutura Laravel existente, os Models e migrations originais sempre que estavam aproveitáveis, os seeders de dados musicais e a entidade adicional `Genre`.

Nenhum arquivo do Front-End foi alterado. O arquivo `.env` privado não foi modificado e foi excluído do pacote final. O `.gitignore` original já ignorava `.env`, e o arquivo não constava como rastreado pelo Git no estado enviado.

## 2. Diagnóstico do projeto original

| Área | Estado encontrado antes das alterações |
|---|---|
| Framework | O `composer.json` e o `composer.lock` indicavam Laravel 12 (`laravel/framework` 12.70.0), embora o enunciado cite Laravel 11. |
| Entidades | Já existiam migrations para `users`, `artists`, `albums`, `songs` e `playlists`. Também havia a entidade adicional `genres`. |
| Relacionamento Artista–Álbuns | Já existia por `artist_id` em `albums`, com `hasMany()` e `belongsTo()`. |
| Relacionamento Álbum–Músicas | Já existia por `album_id` em `songs`, com `hasMany()` e `belongsTo()`. |
| Relacionamento Playlist–Músicas | A migration `playlist_song` criava somente `id` e timestamps; não havia `playlist_id`, `song_id` ou chaves estrangeiras. |
| Soft Deletes | Não havia `deleted_at` nem Trait `SoftDeletes`. |
| CRUD de artistas e álbuns | Havia operações básicas, mas sem paginação, sem FormRequests e sem API Resources. |
| CRUD de músicas | Havia store/show/update/delete, mas `SongController::index()` devolvia uma lista fixa em PHP, não registros do banco. |
| Playlists | O `PlaylistController` consultava `Song`, e não `Playlist`; as rotas de store/show/update/destroy/addSong não tinham métodos correspondentes. |
| Eager Loading | Existia em algumas rotas `show`, mas não de forma consistente nas listagens. |
| Busca e paginação | Havia closures para busca e paginação de músicas, mas a listagem principal não era baseada no banco e os outros recursos não tinham paginação. |
| Mutators/Accessors | Não havia formatação automática no Model. |
| Sanctum | O pacote e uma migration de `personal_access_tokens` existiam, mas `User` não usava `HasApiTokens`; não havia rotas de login nem grupos `auth:sanctum`. |
| FormRequests | Não existiam; as validações eram feitas diretamente nos Controllers. |
| API Resources | Não existiam. |
| Upload | Os campos `cover_image` e `audio_path` eram strings; não havia upload real via Storage. |
| E-mail | Não havia Mailable; o `.env` enviado indicava mailer `log`, não entrega pelo Mailtrap. |
| Exceções | `bootstrap/app.php` tinha o bloco de exceções vazio. |
| Factories/Seeders | Existia `UserFactory`; os seeders de artistas, álbuns e músicas usavam listas fixas, sem factories para essas entidades. |
| CORS | Não existia `config/cors.php`. |
| Deploy/Collection | Não havia URL pública nem Collection Postman/Thunder Client no código enviado. |
| Testes | Havia somente testes de exemplo do esqueleto Laravel, sem testes dos recursos da API. |

## 3. Implementações realizadas nesta cópia

### Banco de dados e Models

- Mantidas as migrations existentes.
- Criada migration complementar para incluir `playlist_id`, `song_id`, chaves estrangeiras com exclusão em cascata e unicidade do par na tabela `playlist_song`.
- Criada migration para `softDeletes()` em `playlists`.
- Adicionada a Trait `SoftDeletes` ao Model `Playlist`.
- Adicionada a Trait `HasApiTokens` ao Model `User` e o relacionamento `User::playlists()`.
- Adicionado `HasFactory` aos Models que ganharam factories.
- Adicionado o Accessor `duration_formatted` ao Model `Song`, com formato `MM:SS`.

### Controllers, rotas e validações

- Corrigido `SongController::index()` para consultar o banco, com busca, filtro, Eager Loading e paginação.
- Mantidas as rotas de consulta de rock, busca e listagem paginada, agora direcionadas ao Controller.
- Refeito `PlaylistController` para operar sobre playlists reais, incluindo CRUD, associação de músicas e isolamento por usuário autenticado.
- Mantidos os CRUDs de artistas, álbuns e músicas, com ajustes para paginação, busca, Eager Loading e respostas por Resource.
- Adicionadas rotas de registro, login, consulta do usuário autenticado e logout.
- Aplicado `auth:sanctum` às operações de escrita e às rotas de playlists.
- Criados FormRequests para autenticação, artistas, álbuns, músicas e playlists.

### JSON, uploads, e-mail e tratamento de erros

- Criados API Resources para usuário, artista, álbum, música e playlist. O Resource de usuário não retorna senha, remember token ou timestamps.
- Implementado upload de capa de álbum e arquivo MP3 pela classe `Storage`, no disco público.
- Incluídos `cover_image_url` e `audio_url` nas respostas, além dos caminhos armazenados.
- Criada a Mailable `WelcomeMail` e sua view de e-mail.
- O registro tenta enviar a mensagem usando o mailer configurado; a resposta informa `welcome_email_sent=false` quando o mailer está em `log` ou ocorre falha SMTP.
- Configurado tratamento centralizado de respostas JSON para validação (422), autenticação (401), registro/rota não encontrada (404) e erro interno (500).
- Criado `config/cors.php`, com origens configuráveis por `CORS_ALLOWED_ORIGINS`.

### Seeders e documentação

- Criadas factories para `Artist`, `Album`, `Song` e `Playlist`; mantida a `UserFactory` existente.
- Atualizado `DatabaseSeeder` para preservar os seeders originais e acrescentar registros simulados via FakerPHP e relacionamentos Eloquent.
- Atualizado `.env.example` para demonstrar conexão MySQL, disco público, SMTP e origens CORS.
- Criada Collection Postman com rotas, métodos, autenticação, corpos JSON, exemplos multipart para uploads e variável de token.
- Criadas instruções de configuração e teste em `docs/README.md`.

## 4. Checklist após as alterações

| Requisito | Situação no código entregue | Observação |
|---|---|---|
| Users, Artists, Albums, Songs e Playlists por Migrations | Implementado | Migrations originais preservadas. |
| Relacionamento Artista 1:N Álbuns | Implementado | Já existia; preservado. |
| Relacionamento Álbum 1:N Músicas | Implementado | Já existia; preservado. |
| Relacionamento Playlist N:M Músicas | Implementado no código | Migration complementar adiciona as duas FKs e a chave única. Execução no banco ainda precisa ser testada no ambiente local. |
| Soft Deletes | Implementado no código | Aplicado a Playlists. |
| CRUD de artistas, álbuns, músicas e playlists | Implementado no código | Operações de escrita exigem autenticação. Usuários têm registro, login e consulta do próprio perfil; não foi criada administração/listagem global de usuários por não haver regra de administrador no enunciado. |
| Eager Loading | Implementado no código | `with()` nas listagens e consultas detalhadas. |
| Paginação | Implementado no código | Listagens usam `paginate(15)`. |
| Busca por nome | Implementado no código | Artistas, álbuns, músicas e playlists têm filtros por `q`; músicas também preservam o filtro de gênero. |
| Mutator/Accessor | Implementado no código | `Song::duration_formatted`. |
| Login e Bearer Token Sanctum | Implementado no código | Requer que migrations estejam aplicadas. |
| Proteção `auth:sanctum` | Implementado no código | Rotas de escrita e playlists protegidas. |
| FormRequests | Implementado no código | Validações retiradas dos Controllers. |
| Upload via Storage | Implementado no código | Capa de álbum e MP3; exige `storage:link`. |
| API Resources | Implementado no código | Resources para os principais recursos da API. |
| Mailable e Mailtrap | Implementação preparada | É obrigatório configurar as credenciais SMTP reais do Mailtrap no `.env` e testar a entrega. |
| Exceções JSON | Implementado no código | Handlers em `bootstrap/app.php`. |
| Factories/FakerPHP | Implementado no código | Factories para Users, Artists, Albums, Songs e Playlists. |
| CORS | Implementado no código | Ajustar origens reais em `CORS_ALLOWED_ORIGINS`. |
| Deploy e MySQL remoto | Pendente | Depende de conta, banco, variáveis e plataforma de hospedagem. |
| `APP_DEBUG=false` em produção | Instrução documentada | Deve ser configurado nas variáveis da plataforma. |
| Collection Postman | Criada | `docs/Spotify_API.postman_collection.json`. |
| Repositório GitHub atualizado | Pendente | Não foi feito push para o GitHub. |

## 5. Verificações executadas neste ambiente

- **Sintaxe PHP:** 67 arquivos PHP foram verificados com `php -l`, sem erros de sintaxe.
- **Rotas:** `php artisan route:list` registrou 33 rotas da API; foi feita verificação de existência dos métodos de Controller referenciados.
- **Middleware:** a listagem detalhada confirmou `auth:sanctum` nas rotas de escrita e de playlists.
- **Collection:** o JSON do Postman foi validado como JSON válido.

### Verificações que não puderam ser executadas

- `php artisan test` não iniciou porque o PHP CLI deste ambiente não possui as extensões `dom`, `mbstring` e `xmlwriter` exigidas pelo PHPUnit.
- `php artisan migrate:fresh --seed` não pôde ser validado porque o PHP CLI não possui driver PDO para SQLite. Também não há driver PDO MySQL disponível neste ambiente.
- As requisições HTTP locais não puderam ser validadas: a execução do Laravel dependeu de `mbstring`, ausente no PHP CLI.
- Não foi possível testar uma conexão real com MySQL, enviar e-mail pelo Mailtrap ou validar upload em uma instalação local funcional.

Portanto, as alterações estão implementadas no código e passaram pela verificação estática disponível, mas a execução funcional contra banco e serviços externos ainda precisa ser validada no ambiente do projeto.

## 6. Pendências necessárias antes da entrega acadêmica

1. **Versão Laravel:** o projeto continua em Laravel 12.70.0, pois era a versão já instalada no código fornecido. O enunciado exige Laravel 11. Se a exigência de versão for literal, será necessário fazer downgrade controlado das dependências com Composer e executar toda a bateria de testes; isso não foi feito sem um ambiente de Composer/PHP com as extensões necessárias.
2. **PHP local:** habilitar pelo menos `pdo_mysql`, `mbstring`, `dom` e `xmlwriter`; habilitar `pdo_sqlite` caso utilize SQLite para testes automatizados.
3. **MySQL:** configurar o banco local de desenvolvimento e executar `php artisan migrate --seed`. Testar `php artisan migrate:fresh --seed` somente em um banco descartável, pois apaga as tabelas e os dados existentes.
4. **Mailtrap:** preencher `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` e `MAIL_FROM_ADDRESS` com os valores da conta Mailtrap. O `.env` original estava com `MAIL_MAILER=log`, que apenas registra o e-mail localmente.
5. **Armazenamento:** executar `php artisan storage:link` e testar upload e URL pública dos arquivos.
6. **CORS:** definir `CORS_ALLOWED_ORIGINS` com a origem exata do Front-End.
7. **Deploy:** configurar a API e MySQL em uma plataforma de hospedagem; definir `APP_ENV=production`, `APP_DEBUG=false` e demais variáveis; então registrar a URL pública real.
8. **Entrega:** importar e executar a Collection Postman, completar testes e atualizar o repositório GitHub.

## 7. Proteção de arquivos e credenciais

O `.env` original foi enviado dentro do ZIP, apesar de estar corretamente ignorado pelo Git. Por segurança, o `.env` foi omitido do pacote final. Preserve o seu arquivo local e não o envie ao GitHub. Caso as credenciais nele contidas sejam reais e tenham sido compartilhadas fora do ambiente esperado, troque-as.
