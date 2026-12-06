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

- Framework CSS: Bootstrap (Grid responsivo, utilitários de layout e componentes JS nativos, além de ser o framework mais usado do mundo).
- Preprocessador CSS: Nenhum (utiliza CSS puro com variáveis customizadas em `:root` para o Design System).
- JavaScript: ES6+ Vanilla JS. O jQuery está declarado como dependência no `package.json` (v4.0.0), mas sua utilização funcional pertence à Entrega 3.
- API Fake Local: JSON Server (pertence à etapa futura do projeto; ainda não implementado).
- API externa pública: MusicBrainz + Cover art Archive (pertence à etapa futura do projeto; ainda não implementado).

## ✅ Checklist | Indicadores de Desempenho (ID) dos Resultados de Aprendizagem (RA)

#### RA1 - Utilizar Frameworks CSS para estilização de elementos HTML e criação de layouts responsivos.

- [x] ID 01 - Prototipa interfaces adaptáveis para no mínimo os tamanhos de tela mobile e desktop, usando ferramentas de design tradicionais (Figma, Quant UX ou Sketch) ou IA (Stitch).
- [x] ID 02 - Implementa layout responsivo com Framework CSS (Bootstrap, Materialize, Tailwind + DaisyUI) usando Flexbox ou Grid do próprio framework.
- [x] ID 03 - Implementa layout responsivo com CSS puro, usando Flexbox ou Grid Layout.
- [x] ID 04 - Utiliza componentes prontos de um Framework CSS (ex.: card, button) e componentes JavaScript do framework (ex.: modal, carousel).
- [x] ID 05 - Cria layout fluido usando unidades relativas (vw, vh, %, em, rem) no lugar de unidades fixas (px).
- [x] ID 06 - Aplica um Design System consistente (cores, tipografia, padrões de componentes) em toda a aplicação.
- [ ] ID 07 - Utiliza Sass (SCSS) com ou sem framework, aplicando variáveis, mixins e funções para modularizar o código.
- [x] ID 08 - Aplica tipografia responsiva (media queries mobile first) ou tipografia fluida (função clamp() + unidades relativas).
- [x] ID 09 - Aplica técnicas de responsividade de imagens usando CSS (object-fit, containers com unidades relativas).
- [x] ID 10 - Otimiza imagens usando formatos modernos (WebP) e carregamento adaptativo (srcset, picture, ou parâmetros do Cloudinary).

#### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente.

- [ ] ID 11 - Implementa validação HTML nativa (campos obrigatórios, tipos, limites de caracteres) com mensagens de erro/sucesso no lado cliente.
- [ ] ID 12 - Aplica expressões regulares (REGEX) para validações customizadas (e-mail, telefone, datas, etc.)
- [ ] ID 13 - Utiliza elementos de seleção em formulários (checkbox, radio, select) para coleta de dados.
- [ ] ID 14 - Implementa leitura e escrita no Web Storage (localStorage/sessionStorage) para persistir dados localmente.

#### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web.

- [x] ID 15 - Configura ambiente com Node.js e NPM para gerenciamento de pacotes e dependências.
- [x] ID 16 - Utiliza boas práticas de versionamento no Git/GitHub (branch main ou branches específicos, uso de .gitignore).
- [ ] ID 17 - Mantém um README.md padronizado, conforme template da disciplina, com checklist preenchido.
- [ ] ID 18 - Organiza arquivos do projeto de forma modular, seguindo padrão de exemplo fornecido.
- [ ] ID 19 - Configura linters e formatadores (ESLint, Prettier) para manter qualidade e padronização do código.

#### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade de páginas web.

- [ ] ID 20 - Utiliza jQuery para manipulação do DOM e interatividade (eventos, animações, manipulação de elementos)
- [ ] ID 21 - Integra e configura um plugin jQuery relevante (ex.: jQuery Mask Plugin).

#### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas, permitindo a obtenção e manipulação de dados dinamicamente.

- [ ] ID 22 - Realiza requisições assíncronas para uma API fake (ex.: JSON Server) para persistir dados de um formulário.
- [ ] ID 23 - Realiza requisições assíncronas para uma API fake para exibir dados na página.
- [ ] ID 24 - Realiza requisições assíncronas para APIs públicas reais (OpenWeather, ViaCEP etc.), exibindo os dados e tratando erros.

## 🚀 Instruções de execução

1. Clonar o repositório:
   ```bash
   git clone https://github.com/matmat277/rank-your-music.git
   cd rank-your-music
   ```
2. Instalar as dependências:
   ```bash
   npm install
   ```
3. Abrir a aplicação com Live Server (VS Code):
   - Abra a pasta `app/` no VS Code
   - Clique com o botão direito sobre `index.html`
   - Selecione "Open with Live Server"

## 📱 Telas da aplicação

A aplicação possui quatro páginas:

| Página                                         | Desktop    | Mobile     |
| ---------------------------------------------- | ---------- | ---------- |
| `app/index.html` – Autenticação                | (pendente) | (pendente) |
| `app/search.html` – Busca e Adição             | (pendente) | (pendente) |
| `app/ranking-detail.html` – Detalhe do Ranking | (pendente) | (pendente) |
| `app/dashboard.html` – Dashboard               | (pendente) | (pendente) |

_Capturas de tela em desktop e mobile devem ser adicionadas aqui para cada uma das quatro páginas acima._
