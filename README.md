# Proposito do Ingles

Aplicativo móvel desenvolvido em React Native com Expo para divulgar o projeto social **Propósito do Inglês** e oferecer atividades interativas de prática da língua inglesa.

O projeto apresenta informações sobre o curso comunitário, permite navegar entre páginas institucionais e executa jogos educativos por nível de inglês. Os dados das atividades são carregados diretamente de um repositório remoto.

## Sobre o projeto

O Propósito do Inglês é um curso gratuit. O aplicativo apresenta o trabalho realizado em São Miguel Paulista, em São Paulo, e reforça a missão de tornar o aprendizado de inglês acessível e prático.

Entre os objetivos da aplicação estão:

- Divulgar o projeto social e sua atuação comunitária.
- Facilitar o acesso às áreas de conteúdo e estudo.
- Proporcionar prática de inglês por meio de jogos.
- Organizar os exercícios por nível e por categoria.
- Disponibilizar uma interface simples para celular, tablet e navegador.

## Funcionalidades

### Pagina inicial

A tela inicial apresenta:

- Identidade visual do projeto.
- Selo com a bandeira estilizada.
- Objetivo do curso.
- Estatísticas do projeto.
- Benefícios oferecidos aos alunos.
- Mensagem bíblica em português e inglês.
- Informações sobre turmas reduzidas, horários acessíveis, material incluso e acolhimento.
- Botão de acesso rápido à seção sobre o projeto.

### Jogos educativos

A aplicação possui três modos de jogo:

- **Múltipla Escolha:** apresenta uma pergunta e várias alternativas.
- **Monte a Frase:** permite selecionar palavras na ordem correta.
- **Forca:** desafia o usuário a descobrir uma palavra letra por letra.

Os jogos podem ser iniciados nos níveis:

- English A1
- English B1
- English C1

Cada atividade usa uma categoria correspondente ao nível selecionado e possui estados de carregamento, erro, conclusão, pontuação e reinício.

#### Pontuação

- O quiz concede 100 pontos por resposta correta.
- O jogo de montar frases concede 100 pontos por frase correta.
- A forca concede 100 pontos ao concluir uma palavra corretamente.

No modo de forca, o jogador pode cometer até seis erros.

### Conteúdo

A área de conteúdo direciona o usuário para:

- **Vídeos e músicas:** destinada a atividades audiovisuais.
- **Livros:** destinada a materiais de leitura.

Enquanto não houver login, essas áreas ficam bloqueadas e não podem ser abertas. Atualmente, elas continuam em desenvolvimento e exibem uma tela informativa de conteúdo futuro após a autenticação.

A tela de conteúdo também apresenta a mensagem **"Junte-se a nós para mais conteúdos"** e um botão de login que abre a tela geral de autenticação.

### Sobre

A página institucional informa:

- Origem e finalidade da organização.
- Endereço de atuação.
- Informações sobre aulas presenciais e encontros online.
- Missão, visão e valores do projeto.
- Link direto para o Instagram oficial `@propositodoingles`.

## Tecnologias utilizadas

- React Native 0.85.3
- React 19.2.3
- Expo SDK 56
- Expo Status Bar
- React Native Paper 4.9.2
- Expo Vector Icons
- JavaScript
- Fetch API
- StyleSheet do React Native

## Estrutura do projeto

```text
Proposito-Do-Ingles-Expo/
├── App.js
├── index.js
├── app.json
├── package.json
├── assets/
├── DadosJogos/
├── pages/
│   ├── ConteudoPage.js
│   ├── DragGamePage.js
│   ├── GameSelectionPage.js
│   ├── HangmanGamePage.js
│   ├── HomePage.js
│   ├── LivrosPage.js
│   ├── MidiasPage.js
│   ├── QuizGamePage.js
│   ├── SobrePage.js
│   ├── LoginPage.js
│   ├── AdminReauthPage.js
│   ├── AdminConteudosPage.js
│   ├── AdminContentEditorPage.js
│   ├── AdminGamesPage.js
│   └── AdminGameEditorPage.js
├── services/
│   ├── gameData.js
│   └── supabase.js
├── supabase/
│   ├── games_schema.sql
│   └── games_seed.sql
├── utils/
│   └── githubGames.js
└── visual/
    ├── AppHeader.js
    ├── FlagMark.js
    └── theme.js
```

## Arquitetura das telas

A navegação é controlada pelo estado local no componente principal [App.js](./App.js).

- `activePage` define a página institucional ativa.
- `gameSelection` guarda o modo e o nível selecionados para iniciar uma atividade.
- `navigate` altera a página e limpa uma seleção de jogo ativa.
- `startGame` configura o modo e a categoria antes de renderizar o jogo.

O cabeçalho compartilhado permite trocar entre Início, Jogos, Conteúdo e Sobre. O histórico ou um sistema de rotas não é utilizado; a troca de telas ocorre pela seleção de componentes React dentro de `App.js`.

### Login geral

O cabeçalho apresenta um botão **Entrar** na extremidade direita. Ele abre uma tela de autenticação com campos de e-mail e senha conectada ao Supabase. Depois do login, o mesmo botão abre o perfil básico, que mostra o e-mail e oferece a opção de sair da conta.

A sessão é persistida no dispositivo por meio do AsyncStorage. Usuários autenticados podem visualizar os conteúdos carregados da tabela `conteudos`.

Quando a sessão pertence ao usuário com `app_metadata.role = "admin"`, aparece ao lado do botão de perfil uma engrenagem. A sessão persistida pode manter esse ícone visível entre aberturas do app; a engrenagem pede a senha novamente e confirma o papel do usuário no Supabase antes de abrir a área administrativa.

Na área de administração, o usuário escolhe entre editar jogos, mídias ou livros. A opção de jogos leva à seleção entre múltipla escolha, montar frase e forca. O editor permite escolher o nível A1, B1 ou C1 e adicionar, editar ou remover itens. Os campos mudam conforme o jogo: pergunta e quatro alternativas com indicação da resposta correta; frase com dica opcional; ou palavra com pista. A tela consulta as tabelas `quiz_questions`, `drag_questions` e `hangman_words` do Supabase, então essas tabelas precisam ter sido criadas pelo script `supabase/games_schema.sql`.

As opções **Editar mídias** e **Editar livros** abrem editores próprios com criação, edição e remoção, usando a tabela `conteudos`. No caso de vídeos, o administrador pode colar o link completo do YouTube; o aplicativo extrai e salva o ID automaticamente. Usuários autenticados podem tocar em um vídeo para reproduzi-lo em um player incorporado no app. No Expo Go/Snack, o player informa o referer da aplicação para atender à exigência de identificação do YouTube. Ao criar um build próprio, atualize esse referer para o identificador Android/iOS do aplicativo. As regras RLS continuam sendo responsáveis pela proteção real das operações no banco.

Os dados públicos de conexão ficam em [supabase.js](./services/supabase.js). A chave utilizada é a Publishable/Anon key, que pode ser exposta no aplicativo. A chave `service_role` e a senha administrativa nunca devem ser incluídas no projeto.

## Dados dos jogos

Os exercícios são obtidos do repositório público:

`AldrickScholarOfSorrow/DadosJogosPropositoIngles`

Arquivos esperados:

- `questionsfull.js` — perguntas de múltipla escolha.
- `drag_and_drop.js` — frases para montar.
- `hangmanWords.js` — palavras e dicas para o jogo da forca.

O serviço [gameData.js](./services/gameData.js) tenta buscar os dados primeiro no GitHub Raw e, caso não consiga, tenta o CDN jsDelivr.

O conteúdo é interpretado como um array JavaScript contendo objetos agrupados por categoria. O carregador:

1. Busca o texto dos arquivos remotos.
2. Localiza o primeiro e o último colchete.
3. Normaliza propriedades JavaScript sem aspas.
4. Remove vírgulas finais.
5. Converte o conteúdo em JSON.
6. Valida se o resultado é uma lista e possui categorias.

Em caso de falha de rede, formato inválido ou ausência de dados, o aplicativo mostra uma tela de erro com opção de tentar novamente.

O utilitário [githubGames.js](./utils/githubGames.js) também contém URLs e funções auxiliares para carregar, interpretar e embaralhar os dados dos jogos.

Os arquivos locais em `DadosJogos/` contêm as mesmas estruturas em arrays JavaScript. O esquema inicial para migrar esses registros para três tabelas do Supabase (`quiz_questions`, `drag_questions` e `hangman_words`) está em [games_schema.sql](./supabase/games_schema.sql). Esse script cria as tabelas, habilita RLS, permite leitura pública para os jogos e limita inserção, edição e remoção ao usuário com `app_metadata.role = "admin"`.

Para carregar em lote as 96 perguntas, 90 frases e 60 palavras existentes, execute [games_seed.sql](./supabase/games_seed.sql) no SQL Editor do Supabase **depois** do esquema. O script ignora registros já existentes com a mesma categoria e texto para evitar duplicações. A aplicação continua usando a fonte remota até a troca do serviço de carregamento.

## Identidade visual

O tema global está definido em [theme.js](./visual/theme.js).

Principais cores:

- Vermelho: `#BA2D38`
- Azul-marinho: `#16355A`
- Azul: `#2B5F91`
- Creme: `#F7F3EA`
- Branco: `#FFFFFF`
- Texto escuro: `#1E2A36`
- Cinza: `#68747F`
- Dourado: `#DDBF6A`
- Linhas: `#DDD8CC`

O componente [FlagMark.js](./visual/FlagMark.js) cria uma marca visual estilizada com cantão azul, estrelas decorativas e faixas vermelhas e brancas.

## Pré-requisitos

Para executar o projeto localmente, é necessário ter instalado:

- Node.js
- npm
- Expo CLI ou `npx`
- Um emulador Android/iOS, ou o aplicativo Expo Go em um dispositivo físico

Uma conexão com a internet é necessária para carregar os exercícios remotos.

## Instalação

1. Entre na pasta do projeto:

```bash
cd Proposito-Do-Ingles-Expo
```

2. Instale as dependências:

```bash
npm install
```

## Executando o aplicativo

Inicie o servidor de desenvolvimento Expo:

```bash
npm start
```

Também é possível iniciar diretamente em uma plataforma:

```bash
npm run android
npm run ios
npm run web
```

Para executar no celular:

1. Abra o Expo Go.
2. Leia o QR Code exibido pelo terminal ou pela interface Expo.
3. Aguarde o aplicativo carregar.

## Configuração da aplicação

As principais informações do app estão em [app.json](./app.json):

- Nome exibido: `prototipo_proposito_ingles`
- Versão: `1.0.0`
- Orientação: retrato
- Suporte a tablet no iOS
- Ícone personalizado
- Interface configurada para modo claro
- Ícone adaptativo configurado para Android
- Favicon configurado para Web

## Melhorias futuras

Com base nas áreas ainda marcadas como desenvolvimento e nas possibilidades do projeto, os próximos passos podem incluir:

- Preencher a área de vídeos e músicas.
- Preencher a área de livros e materiais de leitura.
- Adicionar links externos a recursos educativos.
- Melhorar o sistema de pontuação e resultados.
- Persistir progresso e pontuações no dispositivo.
- Adicionar autenticação e perfis de alunos.
- Ampliar os níveis e categorias dos exercícios.
- Adicionar testes automatizados.
- Melhorar acesso para leitores de tela.
- Implementar navegação dedicada por rotas.
- Publicar builds Android e iOS.

## Organização do código

- `App.js` concentra o estado principal da navegação e decide qual página renderizar.
- `pages/` contém as telas e os componentes principais das páginas.
- `services/` concentra o carregamento e a validação dos dados de jogos.
- `utils/` contém utilitários relacionados aos dados hospedados no GitHub.
- `visual/` reúne componentes visuais reutilizáveis e o tema da interface.
- `assets/` contém ícones, imagem de splash e recursos gráficos do Expo.

## Licença

Este projeto utiliza a licença descrita no arquivo [LICENSE](./LICENSE).
