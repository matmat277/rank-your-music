# 🎶Rank-your-music🎶

Website de listagem de músicas por ordem de preferência própria do usuário.

## Autor: Mateus Neckel de Faveri

O frontend da aplicação foi desenvolvido com HTML, CSS e JavaScript. A persistência de dados via JSON Server e a integração com APIs públicas foram implementadas como parte do projeto.

## 📚 Documentação do Projeto

Para entender as regras de negócio, o escopo e a arquitetura técnica da aplicação, consulte os documentos abaixo:

## 📄 Product Requirements Document (PRD) - Visão geral, atores e histórias de usuário.

- [🛠️ Especificação Técnica (PRD)](https://github.com/matmat277/rank-your-music/blob/main/docs/prd.md)
- [Arquitetura do sistema (architecture)](https://github.com/matmat277/rank-your-music/blob/main/docs/architecture.md)

## 🎨 Design

🎨 Design System - Identidade visual

🖼️ Protótipo no Figma - [Telas interativas da aplicação.](https://www.figma.com/proto/nHBtWB00QHD7x9OkE3OnWS/Rank-your-music?node-id=8-412&t=8w7p30jVC8LTuLHp-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=8%3A412&show-proto-sidebar=1)

🌐 Site em Produção - GitHub Pages

## 💻 Tecnologias e Dependências

- Framework CSS: Bootstrap 5.3.8 (Grid responsivo, utilitários de layout e componentes JS nativos, além de ser o framework mais usado do mundo).
- Preprocessador CSS: Nenhum (utiliza CSS puro com variáveis customizadas em `:root` para o Design System).
- JavaScript: ES6+ Vanilla JS + jQuery 4.0.0 e jQuery Mask Plugin 1.14.16 (Utilizads em conjunto para a manipulação dinâmica do DOM, controle de fluxo do formulário multi-etapas, gerenciamento de modais e requisições assincronas).
- API Fake Local: JSON Server 1.0.0-beta.15 (Empregado como API Fake local para simular a persistência de dados dos cadastros de usuários e suas preferências táticas na coleção `user`).
- API externa pública: MusicBrainz + Cover art Archive (API para coleta de dados ou informações sobre as músicas requisitadas, cover art é parte da API de MusicBrainz que somente localiza imagem do álbum/música).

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
- [x] ID 10 - Otimiza imagens usando carregamento adaptativo (srcset para capas do Cover Art Archive em tamanhos 1x/2x), loading="lazy" e decoding="async" em todas as imagens de capa de álbum.

#### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente.

- [x] ID 11 - Implementa validação HTML nativa (required, type, minlength, maxlength, pattern) em todos os 7 formulários, com atributo novalidate removido de todos eles.
- [x] ID 12 - Aplica expressões regulares (REGEX) para validações customizadas (e-mail, telefone, datas, etc.)
- [x] ID 13 - Utiliza elementos de seleção em formulários (checkbox, radio, select) para coleta de dados.
- [x] ID 14 - Implementa leitura e escrita no Web Storage (localStorage/sessionStorage) para persistir dados localmente.

#### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web.

- [x] ID 15 - Configura ambiente com Node.js e NPM para gerenciamento de pacotes e dependências.
- [x] ID 16 - Utiliza boas práticas de versionamento no Git/GitHub (branch main ou branches específicos, uso de .gitignore).
- [x] ID 17 - Mantém um README.md padronizado, conforme template da disciplina, com checklist preenchido.
- [x] ID 18 - Organiza arquivos do projeto de forma modular, seguindo padrão de exemplo fornecido.
- [x] ID 19 - Configura linters e formatadores (ESLint, Prettier) para manter qualidade e padronização do código.

#### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade de páginas web.

- [x] ID 20 - Utiliza jQuery para manipulação do DOM e interatividade (eventos, animações, manipulação de elementos)
- [x] ID 21 - Integra e configura um plugin jQuery relevante (ex.: jQuery Mask Plugin).

#### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas, permitindo a obtenção e manipulação de dados dinamicamente.

- [x] ID 22 - Realiza requisições assíncronas para uma API fake (ex.: JSON Server) para persistir dados de um formulário.
- [x] ID 23 - Realiza requisições assíncronas para uma API fake para exibir dados na página.
- [x] ID 24 - Realiza requisições assíncronas para APIs públicas reais (OpenWeather, ViaCEP etc.), exibindo os dados e tratando erros.

## Imagens do Site funcional

- Dashboard
  ![alt text](docs/screenshots/Dashboard.png)

- Tela de Login
  ![alt text](docs/screenshots/LoginScreen.png)

- Detalhes do Ranking
  ![alt text](docs/screenshots/RankingDetail.png)

- Aba de pesquisa
  ![alt text](docs/screenshots/SearchScreen.png)
