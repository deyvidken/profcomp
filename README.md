# Trilha de Nivelamento e Progressão Digital

Cartilha digital interativa para gestores, coordenadores e professores da Educação Básica. Produto educacional do Mestrado Profissional em Ensino de Computação (PROFCOMP), IFS, Campus Itabaiana.

Autoria: Deyvid Kenned Teixeira de Jesus. Orientação: Prof.ª Dra. Eline Alves Santos.

## Publicar no GitHub pela primeira vez

1. Crie uma conta em github.com e clique em **New repository**.
2. Dê um nome, por exemplo `trilha-digital`, marque **Public** e clique em **Create repository**.
3. Clique em **uploading an existing file** e arraste **tudo o que está dentro desta pasta** (o arquivo `index.html` precisa ficar na raiz). Clique em **Commit changes**.
4. Vá em **Settings > Pages**. Em **Branch**, escolha `main` e `/ (root)`. Clique em **Save**.
5. Em poucos minutos o endereço aparece no topo dessa página: `https://SEU-USUARIO.github.io/trilha-digital/`. Este é o link para enviar.

Para que a imagem da capa apareça ao enviar o link em aplicativos de mensagem, abra `index.html` no GitHub e troque `imagem-de-capa.png`, na linha `og:image`, pelo endereço completo da imagem.

## Editar a cartilha

Abra o link com `?editar` no final: `https://SEU-USUARIO.github.io/trilha-digital/?editar`

- Clique em um texto tracejado e escreva direto na página.
- **Conteúdo**: adicionar, mover e excluir blocos, trocar imagens.
- **Páginas**: criar, ordenar, ocultar, duplicar e excluir.
- **Dados**: atividades, cursos, critérios, missões, matrizes e modelos.
- **Visual**: título, autoria, logotipos, link do questionário e cores.
- **Publicar**: enviar para o GitHub ou baixar uma cópia.

Tudo o que você edita fica como rascunho no seu navegador até publicar.

## Usuário e senha do painel

No primeiro acesso, o painel pede que você crie usuário e senha. Eles passam a valer para todos **depois de publicar**. Para trocar, use a aba **Publicar**.

Use uma senha só da cartilha. O repositório é público e guarda um resumo criptográfico dela, não a senha. A tela de acesso afasta curiosos, mas quem impede alterações na versão publicada é o token do GitHub: sem ele, ninguém publica.

Esqueceu a senha? No GitHub, edite `js/conteudo.js`, apague o bloco `"acesso": { ... }` e a vírgula ao lado dele, e salve. O painel pedirá um novo acesso.

## Criar o token para publicar pelo painel

1. No GitHub, abra **Settings > Developer settings > Personal access tokens > Fine-grained tokens** e clique em **Generate new token**.
2. Em **Repository access**, escolha **Only select repositories** e marque só este repositório.
3. Em **Permissions > Repository permissions**, coloque **Contents** em **Read and write**.
4. Escolha um prazo de validade, gere e guarde o token como uma senha. Não envie a ninguém nem coloque dentro do repositório.

Sem token também funciona: no painel, clique em **Baixar conteudo.js** e substitua o arquivo na pasta `js` do repositório.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Abre a cartilha |
| `js/conteudo.js` | Todos os textos e dados. É o único arquivo que o painel altera |
| `js/cartilha.js` | Páginas, navegação e recursos interativos |
| `js/painel.js` | Painel do autor |
| `js/ilustracoes.js` | Ilustrações originais |
| `css/estilo.css` | Visual |
| `sw.js` | Uso sem internet depois da primeira visita |

As fontes Lexend e Atkinson Hyperlegible Next usam a licença SIL Open Font License 1.1.
