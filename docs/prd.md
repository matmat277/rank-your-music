# Product Requirements Document (PRD) || Rank your music

Mateus Neckel de Faveri || Projeto Rank your music

## 1. Visão geral e Objetivos

**Rank your music** é uma aplicação web que permite aos usuários criar e gerenciar múltiplos rankings personalizados de músicas. Como objetivo

## 2. Atores do Sistema

- **Visitante:** Usuário não autenticado que acessa a aplicação e pode visualizar rankings públicos disponibilizados pelos usuários.
- **Usuário:** Usuário autenticado que pode criar, visualizar e gerenciar seus próprios rankings, além de definir a visibilidade de cada ranking.
- **API de Músicas:** Serviço externo responsável por fornecer informações sobre as músicas pesquisadas pelo usuário, como título, artista, álbum e imagem de capa.

## 3. Histórias de usuário e Escopo

### 🔐 Épico 1: Autenticação

US01 — Criar Conta: Como um Visitante, quero criar uma conta para poder utilizar as funcionalidades de criação e gerenciamento de rankings.

Critérios de Aceitação:

- O usuário deve fornecer os dados necessários para criação da conta.
- Os campos obrigatórios devem ser validados.
- Uma conta não deve ser criada com um identificador já utilizado.

US02 — Realizar Login: Como um Usuário, quero realizar login para acessar meus rankings e funcionalidades pessoais.

Critérios de Aceitação:

- O usuário deve fornecer suas credenciais.
- Credenciais inválidas devem impedir o acesso.
- Após o login, o usuário deve ser direcionado para sua área autenticada.

US03 — Encerrar Sessão: Como um Usuário autenticado, quero encerrar minha sessão para impedir que outras pessoas utilizem minha conta no dispositivo.

Critérios de Aceitação:

- Dado que o usuário está autenticado, quando selecionar a opção de encerrar sessão, então o sistema deve finalizar sua sessão.
- Dado que a sessão foi encerrada, quando o sistema concluir a operação, então deve remover os dados de autenticação da sessão e redirecionar o usuário para a tela de login.
- Dado que o usuário encerrou a sessão, quando tentar acessar uma página restrita pelo endereço direto ou pelo botão Voltar do navegador, então o sistema deve impedir o acesso e solicitar uma nova autenticação.
- Dado que o usuário encerrou a sessão, quando acessar novamente o sistema, então não deve ser considerado autenticado até realizar um novo login.

### 🏆 Épico 2: Gerenciamento de Rankings

US04 — Criar Ranking: Como um Usuário, quero criar um ranking para organizar músicas de acordo com um determinado critério ou preferência.

Critérios de Aceitação:

- O ranking deve possuir um nome.
- O usuário deve ser definido como proprietário do ranking.
- O usuário deve poder definir a visibilidade do ranking como público ou privado.
- Um ranking recém-criado deve poder receber músicas.

US05 — Visualizar Meus Rankings: Como um Usuário, quero visualizar os rankings que criei para acessar e gerenciar minhas listas.

Critérios de Aceitação:

- Dado que o usuário está autenticado, quando acessar a área de seus rankings, então o sistema deve apresentar os rankings associados à sua conta.
- Dado que existem rankings criados por diferentes usuários, quando o usuário visualizar sua lista, então devem ser apresentados somente os rankings de sua autoria.
- Dado que o usuário ainda não criou nenhum ranking, quando acessar a área de seus rankings, então o sistema deve apresentar uma mensagem informando que não existem rankings cadastrados e orientar a criação de um.
- Dado que a lista de rankings foi apresentada, quando o usuário selecionar um deles, então o sistema deve permitir o acesso à respectiva página de detalhes.

US06 — Editar Ranking: Como um Usuário, quero editar as informações de um ranking para mantê-lo atualizado.

Critérios de Aceitação:

- O proprietário deve poder alterar o nome do ranking.
- O proprietário deve poder alterar sua visibilidade.
- As alterações devem ser persistidas.

US07 — Excluir Ranking: Como um Usuário, quero excluir um ranking que não desejo mais manter.

Critérios de Aceitação:

- Somente o proprietário pode excluir o ranking.
- O sistema deve solicitar confirmação antes da exclusão.
- Após a exclusão, o ranking não deve mais aparecer entre os rankings do usuário.

### 🎶 Épico 3: Gerenciamento de Músicas

US08 — Pesquisar Música: Como um Usuário, quero pesquisar músicas por meio da aplicação para encontrar músicas que desejo adicionar aos meus rankings.

Critérios de Aceitação:

- A pesquisa deve utilizar a API externa de músicas.
- O sistema deve apresentar os resultados encontrados.
- Cada resultado deve apresentar informações suficientes para identificar a música.

US09 — Adicionar Música ao Ranking: Como um Usuário, quero adicionar uma música encontrada na pesquisa a um ranking para incluí-la na minha classificação.

Critérios de Aceitação:

- A música deve ser associada ao ranking selecionado.
- A música deve aparecer no ranking após ser adicionada.
- Uma mesma música não deve ser adicionada mais de uma vez ao mesmo ranking.

US10 — Remover Música do Ranking: Como um Usuário, quero remover uma música do ranking para alterar seu conteúdo.

Critérios de Aceitação:

- Dado que o usuário está visualizando um ranking de sua autoria, quando selecionar a opção de remover uma música, então o sistema deve solicitar a confirmação da operação.
- Dado que o usuário confirmou a remoção, quando a operação for concluída, então a música deve deixar de aparecer naquele ranking.
- Dado que o usuário desistiu da remoção, quando cancelar a confirmação, então a música deve permanecer no ranking.
- Dado que uma música foi removida, quando a lista for atualizada, então a ordem e a numeração das músicas restantes devem permanecer consistentes.
- Dado que uma música foi removida de um ranking, quando o usuário consultar o catálogo ou outro ranking que contenha a mesma música, então ela deve continuar disponível nesses locais.
- Dado que a remoção não pôde ser concluída, quando ocorrer uma falha na operação, então o sistema deve informar o usuário e manter a música na lista.

US11 — Reordenar Músicas: Como um Usuário, quero alterar a posição das músicas dentro de um ranking para representar corretamente minhas preferências.

Critérios de Aceitação:

- O usuário deve poder alterar a posição de uma música.
- A ordem definida pelo usuário deve ser persistida.
- A posição das demais músicas deve ser atualizada adequadamente.
