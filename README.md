# 🎶 Rank Your Music

Website acadêmico para criação e gerenciamento de rankings musicais personalizados por ordem de preferência do usuário, com persistência local via **JSON Server** e pesquisa real de músicas e álbuns pela **MusicBrainz API**.

## Autor

Mateus Neckel de Faveri

---

## 📁 Estrutura de Diretórios

```text
rank-your-music/
├── app/
│   ├── index.html                  # Roteador inicial (redireciona para dashboard ou login)
│   ├── index.js                    # Utilitários globais, layout compartilhado e toasts
│   ├── style.css                   # Design System e estilos globais
│   │
│   ├── components/
│   │   ├── menu.html               # Barra de navegação autenticada compartilhada
│   │   └── footer.html             # Rodapé compartilhado
│   │
│   ├── pages/
│   │   ├── login/
│   │   │   ├── index.html          # Tela de login e cadastro
│   │   │   ├── login.css
│   │   │   └── login.js
│   │   ├── dashboard/
│   │   │   ├── index.html          # Painel de rankings do usuário autenticado
│   │   │   ├── dashboard.css
│   │   │   └── dashboard.js
│   │   ├── search/
│   │   │   ├── index.html          # Busca real na MusicBrainz e adição ao ranking
│   │   │   ├── search.css
│   │   │   └── search.js
│   │   └── ranking-detail/
│   │       ├── index.html          # Detalhes, estatísticas reais, edição e remoção
│   │       ├── ranking-detail.css
│   │       └── ranking-detail.js
│   │
│   ├── model/
│   │   ├── user.js                 # Modelo de usuário
│   │   ├── ranking.js              # Modelo de ranking
│   │   └── track.js                # Modelo de música/faixa
│   │
│   ├── service/
│   │   ├── api.js                  # Cliente REST centralizado para o JSON Server
│   │   ├── auth-service.js         # Login, cadastro, logout e proteção de sessão
│   │   └── music-service.js        # Integração real com MusicBrainz e Cover Art Archive
│   │
│   └── util/
│       ├── storage.js              # Leitura/escrita em sessionStorage e localStorage
│       └── validations.js          # Validações HTML + REGEX (e-mail, telefone, senha, nota)
│
├── assets/
│   └── img/
│       └── default-cover.svg       # Capa padrão local para fallback
├── docs/                           # Documentação de arquitetura, PRD e design system
├── db.json                         # Banco de dados local do JSON Server
├── package.json
├── README.md
└── .gitignore
```

---

## 💻 Tecnologias Utilizadas

- **HTML5 & CSS3**: estrutura semântica, variáveis CSS em `:root`, CSS Grid responsivo (`.css-grid`) e tipografia fluida com `clamp()`.
- **Bootstrap 5.3.8 & Bootstrap Icons 1.11.3**: grid responsivo, cards, modais, dropdowns e toasts.
- **JavaScript ES6+ (Módulos)**: separação em `model/`, `service/`, `util/` e `pages/`.
- **jQuery 4.0.0 & jQuery Mask Plugin 1.14.16**: manipulação do DOM, eventos e máscara `(00) 00000-0000` no campo de telefone.
- **Web Storage (`sessionStorage` e `localStorage`)**: manutenção da sessão autenticada, opção "Manter conectado", ranking ativo e preferência de ordenação.
- **JSON Server 1.0.0-beta.15**: API REST local para persistência em `db.json`.
- **MusicBrainz API v2 & Cover Art Archive**: pesquisa real de gravações (`recording`), lançamentos (`release`) e capas de álbuns.

---

## 🚀 Instalação e Execução

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/matmat277/rank-your-music.git
cd rank-your-music
npm install
```

### 2. Iniciar o JSON Server (API local)

Em um terminal na raiz do projeto:

```bash
npm run server
```

O JSON Server ficará disponível em `http://localhost:3000`.

### 3. Iniciar o Frontend

Você pode servir o frontend de duas formas a partir da **raiz do repositório** (`rank-your-music/`):

- **Opção A (comando único API + arquivos estáticos):**

  ```bash
  npm start
  ```

  Acesse `http://localhost:3000/app/` no navegador.

- **Opção B (VS Code Live Server ou servidor HTTP separado):**
  Abra a pasta raiz `rank-your-music/` no VS Code, inicie o Live Server (ex.: porta `5500`) e acesse `http://127.0.0.1:5500/app/`.

> **Observação:** Os caminhos das bibliotecas locais (`../../../node_modules/...`) e dos módulos ES6 exigem que a aplicação seja acessada via servidor HTTP a partir da raiz do projeto (não via `file://`).

### Credenciais de demonstração (`db.json`)

- **E-mail:** `julian.reydelmusica@server.com`
- **Senha:** `secretPass1234#`

---

## 🔌 Endpoints Utilizados

### JSON Server (`http://localhost:3000`)

| Recurso | Método | Endpoint | Finalidade |
| --- | --- | --- | --- |
| Usuários | `GET` | `/users` e `/users?email={email}` | Consultar usuários e validar login/duplicidade |
| Usuários | `POST` | `/users` | Cadastrar novo usuário |
| Rankings | `GET` | `/rankings` e `/rankings?_where={"userId":{"eq":"{id}"}}` | Listar rankings apenas do usuário autenticado |
| Rankings | `GET` | `/rankings/{id}` | Carregar detalhes de um ranking específico |
| Rankings | `POST` | `/rankings` | Criar novo ranking vinculado ao usuário |
| Rankings | `PATCH` | `/rankings/{id}` | Atualizar título, categoria, visibilidade e descrição |
| Rankings | `DELETE` | `/rankings/{id}` | Excluir ranking (após remover faixas vinculadas) |
| Músicas | `GET` | `/tracks?_where={"rankingId":{"eq":"{id}"}}` | Consultar faixas vinculadas a um ranking |
| Músicas | `POST` | `/tracks` | Adicionar música pesquisada ao ranking selecionado |
| Músicas | `PATCH` | `/tracks/{id}` | Editar nota, posição, tier, destaque e anotações |
| Músicas | `DELETE` | `/tracks/{id}` | Remover música do ranking |

### API Pública Externa (MusicBrainz + Cover Art Archive)

- `GET https://musicbrainz.org/ws/2/recording?query={termo}&fmt=json&limit=12` — busca músicas/gravações reais.
- `GET https://musicbrainz.org/ws/2/release?query={termo}&fmt=json&limit=12` — busca álbuns/lançamentos reais.
- `GET https://coverartarchive.org/release/{releaseMbid}/front-250` — obtém a capa do lançamento quando há `releaseMbid` disponível (com fallback local para `assets/img/default-cover.svg`).

A tela de busca exibe explicitamente os estados de **carregamento**, **resultados encontrados**, **nenhum resultado**, **erro de conexão** e **erro da API** (incluindo limite de taxa HTTP 503/429 da MusicBrainz), utilizando apenas os dados reais retornados sem gerar notas ou artistas fictícios.

---

## ⚠️ Limitações da Aplicação

- **Hospedagem estática vs. banco local:** O GitHub Pages serve apenas arquivos estáticos (HTML/CSS/JS). O JSON Server precisa rodar localmente na máquina (`http://localhost:3000`) para que cadastro, login, criação/edição/exclusão de rankings e músicas persistam no `db.json`.
- **Autenticação demonstrativa:** A verificação de login e senha diretamente no JSON Server (`db.json`) tem finalidade exclusivamente acadêmica/demonstrativa local e **não deve ser considerada segura para ambiente de produção** (não utiliza hash de senha, JWT ou backend real).
- **Rate limit da MusicBrainz:** A API pública gratuita da MusicBrainz limita requisições frequentes em sequência (~1 req/s por IP), podendo retornar HTTP 503 temporariamente em buscas seguidas.

---

## ✅ Checklist | Requisitos da Entrega 3

- [x] **ID 11**: Validação HTML nativa (`required`, `type="email"`, `minlength`, `maxlength`, `min`, `max`, `pattern`).
- [x] **ID 12**: Validação customizada com REGEX (`EMAIL_REGEX` e `PHONE_REGEX` em `app/util/validations.js`).
- [x] **ID 13**: Elementos de seleção em formulários (`checkbox` em login/cadastro/faixa destaque, `radio` em visibilidade e tipo de busca, `select` em categoria, ordenação, ranking de destino e classificação).
- [x] **ID 14**: Web Storage (`sessionStorage` e `localStorage` em `app/util/storage.js`).
- [x] **ID 17**: `README.md` atualizado com instruções, endpoints, limitações e checklist.
- [x] **ID 18**: Organização modular em `app/pages/`, `app/model/`, `app/service/`, `app/util/` e `app/components/`.
- [x] **ID 20**: Utilização efetiva do jQuery para eventos, manipulação do DOM e interatividade.
- [x] **ID 21**: Plugin jQuery Mask (`(00) 00000-0000`) no campo de telefone do cadastro.
- [x] **ID 22**: Requisições assíncronas `POST` no JSON Server (usuários, rankings e faixas).
- [x] **ID 23**: Requisições assíncronas `GET` no JSON Server (usuários, rankings do usuário e faixas do ranking).
- [x] **ID 24**: Integração real com API pública MusicBrainz com tratamento de carregamento, resultados vazios e erros.
