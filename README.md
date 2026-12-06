# 🎶Rank-your-music🎶

Website de listagem de músicas por ordem de preferência própria do usuário.

## Autor: Mateus Neckel de Faveri

O frontend da aplicação foi desenvolvido com HTML, CSS e JavaScript. A persistência de dados via JSON Server e a integração com APIs públicas pertencem à etapa futura do projeto.

## 📚 Documentação do Projeto

Para entender as regras de negócio, o escopo e a arquitetura técnica da aplicação, consulte os documentos abaixo:

## 📄 Product Requirements Document (PRD) - Visão geral, atores e histórias de usuário.

- [🛠️ Especificação Técnica (PRD)](https://github.com/matmat277/rank-your-music/blob/main/docs/prd.md)
- [Arquitetura do sistema (architecture)](https://github.com/matmat277/rank-your-music/blob/main/docs/architecture.md)

## 🎨 Design

🎨 Design System - [Identidade visual](./docs/design-system.md)

🖼️ Protótipo no Figma - [Telas interativas da aplicação.](https://www.figma.com/proto/nHBtWB00QHD7x9OkE3OnWS/Rank-your-music?node-id=8-412&t=8w7p30jVC8LTuLHp-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=8%3A412&show-proto-sidebar=1)

## 🌐 Site em Produção - GitHub Pages (A partir da Entrega 3)

## 💻 Tecnologias e Dependências

- Framework CSS: Bootstrap 5.3 (Grid responsivo, utilitários de layout e componentes JS nativos).
- Bootstrap Icons: ícones da interface.
- Google Fonts: Inter (tipografia).
- CSS Puro: variáveis customizadas em `:root` para o Design System, CSS Grid puro, tipografia fluida com `clamp()`.
- JavaScript: ES6+ com módulos (import/export). Separação por responsabilidade (auth, validations, storage, api, music-api, dashboard, search, ranking-detail).
- jQuery: manipulação do DOM e eventos (ID 20).
- jQuery Mask Plugin: máscara de entrada em campo de telefone (ID 21).
- JSON Server: API fake local para persistência de dados (ID 22, ID 23).
- MusicBrainz API: API pública real para busca de músicas/álbuns (ID 24).
- Web Storage: localStorage e sessionStorage para sessão e preferências (ID 14).

### Dependências instaladas (`npm install`)

```json
"dependencies": {
  "bootstrap": "^5.3.8",
  "bootstrap-icons": "^1.11.3",
  "jquery": "^4.0.0",
  "jquery-mask-plugin": "^1.14.16",
  "uuid": "^14.0.2"
},
"devDependencies": {
  "gh-pages": "^6.3.0",
  "json-server": "^1.0.0-beta.15"
}
```

## ✅ Checklist | Indicadores de Desempenho (ID) dos Resultados de Aprendizagem (RA)

#### RA1 - Utilizar Frameworks CSS para estilização de elementos HTML e criação de layouts responsivos.

- [x] ID 01 - Prototipa interfaces adaptáveis para no mínimo os tamanhos de tela mobile e desktop, usando ferramentas de design tradicionais (Figma, Quant UX ou Sketch) ou IA (Stitch).
- [x] ID 02 - Implementa layout responsivo com Framework CSS (Bootstrap) usando Flexbox ou Grid do próprio framework.
- [x] ID 03 - Implementa layout responsivo com CSS puro, usando Flexbox ou Grid Layout.
- [x] ID 04 - Utiliza componentes prontos de um Framework CSS (card, button, modal, dropdown, toast) e componentes JavaScript do framework.
- [x] ID 05 - Cria layout fluido usando unidades relativas (vw, vh, %, em, rem) no lugar de unidades fixas (px).
- [x] ID 06 - Aplica um Design System consistente (cores, tipografia, padrões de componentes) em toda a aplicação.
- [ ] ID 07 - Utiliza Sass (SCSS) com ou sem framework, aplicando variáveis, mixins e funções para modularizar o código.
- [x] ID 08 - Aplica tipografia responsiva (media queries mobile first) ou tipografia fluida (função clamp() + unidades relativas).
- [x] ID 09 - Aplica técnicas de responsividade de imagens usando CSS (object-fit, containers com unidades relativas).
- [x] ID 10 - Otimiza imagens usando formatos modernos (WebP) e carregamento adaptativo (srcset, picture).

#### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente.

- [x] ID 11 - Implementa validação HTML nativa (campos obrigatórios, tipos, limites de caracteres) com mensagens de erro/sucesso no lado cliente.
- [x] ID 12 - Aplica expressões regulares (REGEX) para validações customizadas (e-mail, telefone, datas, etc.)
- [x] ID 13 - Utiliza elementos de seleção em formulários (checkbox, radio, select) para coleta de dados.
- [x] ID 14 - Implementa leitura e escrita no Web Storage (localStorage/sessionStorage) para persistir dados localmente.

#### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web.

- [x] ID 15 - Configura ambiente com Node.js e NPM para gerenciamento de pacotes e dependências.
- [x] ID 16 - Utiliza boas práticas de versionamento no Git/GitHub (branch main, uso de .gitignore).
- [x] ID 17 - Mantém um README.md padronizado, conforme template da disciplina, com checklist preenchido.
- [x] ID 18 - Organiza arquivos do projeto de forma modular, seguindo padrão de exemplo fornecido (módulos JS por responsabilidade).
- [ ] ID 19 - Configura linters e formatadores (ESLint, Prettier) para manter qualidade e padronização do código.

#### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade de páginas web.

- [x] ID 20 - Utiliza jQuery para manipulação do DOM e interatividade (eventos, animações, manipulação de elementos).
- [x] ID 21 - Integra e configura um plugin jQuery relevante (jQuery Mask Plugin) em campo de telefone.

#### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas, permitindo a obtenção e manipulação de dados dinamicamente.

- [x] ID 22 - Realiza requisições assíncronas POST para uma API fake (JSON Server) para persistir dados de formulário (cadastro de usuário, criação de ranking, adição de faixa).
- [x] ID 23 - Realiza requisições assíncronas GET para uma API fake (JSON Server) para exibir dados na página (rankings do usuário, faixas do ranking).
- [x] ID 24 - Realiza requisições assíncronas para API pública real (MusicBrainz), exibindo os dados e tratando erros de conexão, carregamento e resultados vazios.

## 🚀 Instruções de execução

### 1. Clonar o repositório

```bash
git clone https://github.com/matmat277/rank-your-music.git
cd rank-your-music
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Iniciar o JSON Server (API fake local)

O JSON Server simula um backend REST usando o arquivo `db.json`. Rode em um terminal separado:

```bash
npm run server
```

O servidor estará disponível em `http://localhost:3000` com os endpoints:
- `GET/POST /users`
- `GET/POST /rankings`
- `GET/POST/DELETE /tracks`

### 4. Abrir a aplicação frontend

Use a extensão **Live Server** do VS Code:

- Abra a pasta `app/` no VS Code
- Clique com o botão direito sobre `index.html`
- Selecione "Open with Live Server"

Ou abra diretamente o arquivo `app/index.html` no navegador.

**Nota:** As páginas restritas (dashboard, search, ranking-detail) verificam sessão via `sessionStorage`. Se não houver usuário logado, você será redirecionado para o login.

### Usuário de demonstração (pré-cadastrado no db.json)

- E-mail: `julian.reydelmusica@server.com`
- Senha: `secretPass1234#`

## 📱 Telas da aplicação

A aplicação possui quatro páginas:

| Página | Caminho | Descrição |
|--------|---------|-----------|
| Autenticação | `app/index.html` | Login e cadastro de usuário |
| Dashboard | `app/dashboard.html` | Painel de rankings do usuário |
| Busca e Adição | `app/search.html` | Pesquisa musical via MusicBrainz e adição ao ranking |
| Detalhe do Ranking | `app/ranking-detail.html` | Detalhes de um ranking com listagem de faixas |

## 🔐 Funcionalidades implementadas

1. **Autenticação:** login, cadastro e encerramento de sessão com persistência em `sessionStorage` e `localStorage`.
2. **Validações:** atributos HTML nativos (`required`, `type`, `pattern`, `minlength`) e validação REGEX customizada para e-mail.
3. **Web Storage:** sessão do usuário mantida após recarregar a página; preferências em `localStorage`.
4. **JSON Server:** API fake local com endpoints REST para usuários, rankings e faixas.
5. **MusicBrainz API:** busca real de álbuns/músicas com tratamento de carregamento, resultados vazios e erros de conexão.
6. **jQuery:** manipulação de DOM e eventos em toda a aplicação.
7. **jQuery Mask:** máscara de telefone `(00) 00000-0000` no cadastro.

## ⚠️ Limitações

- O GitHub Pages hospeda apenas o frontend estático. O JSON Server não é executado na publicação. As funcionalidades de POST/GET para a API fake funcionam apenas em ambiente local.
- A API pública MusicBrainz depende de conexão com a internet e pode limitar requisições sem autenticação.
- Os dados salvos via JSON Server persistem apenas no `db.json` local da máquina onde o servidor está rodando.

## 🏷️ Criação da tag `entrega-3`

Após concluir e testar a implementação, crie a tag no Git:

```bash
git add -A
git commit -m "feat: implementa requisitos da Entrega 3"
git tag entrega-3
git push origin main --tags
```
