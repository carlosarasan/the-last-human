# Como colocar o seu próprio design nos personagens

O jogo procura automaticamente imagens nesta pasta. Se encontrar, usa a sua arte
no lugar da pixel art padrão. Se não encontrar, usa a padrão. Não precisa mexer em código.

## Jeito mais fácil: a partir de uma FOTO

Abra **`ferramentas/foto-para-pixel.html`** (dois cliques). Ela transforma a foto de uma pessoa em:

- um **retrato** em pixel art (o rosto de verdade, usado na seleção, nos diálogos e no HUD);
- um **personagem 16x16** com o cabelo, o tom de pele, os óculos, a barba e as roupas da pessoa.

Ela já baixa os arquivos com o nome certo. Depois é só mover para esta pasta.

## Nomes dos arquivos

| Personagem | Arma         | Sprite do jogo | Retrato (opcional) |
|------------|--------------|----------------|--------------------|
| Dan        | Arco e flecha| `dan.png`      | `dan_retrato.png`  |
| Biel       | Espada       | `biel.png`     | `biel_retrato.png` |
| Mi         | Pistola EMP  | `mi.png`       | `mi_retrato.png`   |
| Keu        | Lança        | `keu.png`      | `keu_retrato.png`  |
| Nem        | Frigideira   | `nem.png`      | `nem_retrato.png`  |
| Bino       | Laço         | `bino.png`     | `bino_retrato.png` |

Hoje os personagens usam os bonecos de pixel art desenhados no próprio jogo (`js/data.js`),
feitos com base nas fotos. Eles também servem de retrato. Esta pasta só é necessária
se um dia você quiser trocar algum boneco por outro desenho.

Coloque os arquivos **direto nesta pasta** (`assets/personagens/`), não dentro de `modelos/`.

## Desenhando à mão: formato do sprite (`<nome>.png`)

Uma tira horizontal com **4 quadros quadrados**, todos do mesmo tamanho, com o personagem
**olhando para a DIREITA** (o jogo espelha sozinho para a esquerda):

```
[ parado ][ andando 1 ][ andando 2 ][ atacando ]
```

- Tamanho recomendado de cada quadro: **16x16** (igual ao jogo), ou seja, imagem final de **64x16**.
  Também funciona 24x24 ou 32x32, mas o personagem aparece maior.
- Fundo **transparente** (PNG), com os pés tocando a **base** do quadro.
- A arma é desenhada pelo jogo. Desenhe o personagem **sem a arma na mão**.

Na pasta `modelos/` estão os sprites atuais nesse formato, para abrir num editor de pixel art
(Aseprite, Piskel, LibreSprite...) e redesenhar por cima.

## Retrato (`<nome>_retrato.png`), opcional

Imagem quadrada (48x48 recomendado). Se não existir, o jogo usa o primeiro quadro do sprite.

> Depois de colocar as imagens, recarregue o jogo (F5).
