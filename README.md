# 10 anos de @migos

Apresentação animada em homenagem aos 10 anos da Pizzaria @migos.com (29/11/2016 – 29/11/2026) e à equipe.
Página estática: HTML + CSS + JavaScript puro, sem dependências externas (as fontes estão em `assets/fonts`).

## Como usar
- **Avançar:** clique no slide, seta →, espaço ou deslize para a esquerda no celular
- **Voltar:** clique no terço esquerdo do slide, seta ← ou deslize para a direita
- **Tela cheia:** botão ⤢ na barra de baixo ou tecla **F**
- **Modo automático:** botão **Auto** ou tecla **A**. Cada slide fica 14 s na tela, e o modo espera o áudio terminar antes de passar
- **Ir direto para um slide:** bolinhas na barra, ou endereço com `#número` (ex.: `index.html#14`)
- **Música de fundo:** começa sozinha no primeiro clique. Para ligar ou desligar, use o botão ♫ ou a tecla **M**. Enquanto a voz da Adriana toca, a música abaixa quase até sumir e volta devagar quando a voz termina
- A barra de controles some depois de 3 s sem mexer o mouse e volta quando ele se move

A apresentação é montada num palco 16:9 (1600×900) que se ajusta sozinho a qualquer tela: TV, notebook, tablet ou celular.

## Publicar no GitHub Pages
1. Crie um repositório no GitHub (ex.: `amigos-10-anos`)
2. Envie **o conteúdo desta pasta** (o `index.html` precisa ficar na raiz do repositório)
3. No repositório, abra **Settings → Pages**, escolha *Deploy from a branch*, a branch `main` e a pasta `/ (root)`, e salve
4. Em 1 ou 2 minutos o site fica no ar em `https://SEU-USUARIO.github.io/amigos-10-anos/`

## Para testar no computador
Abra o `index.html` direto no navegador, ou rode `python -m http.server` nesta pasta e acesse `http://localhost:8000`.

## Estrutura
```
index.html          slides (texto de cada slide está aqui)
css/style.css       visual e animações
js/main.js          navegação, ajuste de tela, áudio, modo automático
assets/img/         logos, fotos da equipe (equipe/) e da história (historia/)
assets/audio/       mensagem da Adriana (partes 1 a 6 e completa) e trilha.mp3
assets/fonts/       Fraunces e Nunito Sans (licença OFL)
```

## Trilha sonora
`assets/audio/trilha.mp3` é uma composição original feita para esta apresentação (piano e acordes suaves em Fá maior, 66 bpm, loop de cerca de 2 minutos). Ela foi gerada por código, não usa nenhuma gravação de terceiros e não tem direitos autorais de outras pessoas.
