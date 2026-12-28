# The Last Human

![Capa do jogo](loja/capa.png)

Jogo de ação 2D em pixel art para Windows e Android. Em 2049, uma inteligência artificial saiu do controle, e a resistência precisa desfazer a revolução das máquinas. Com humor, o jogo fala sobre privacidade, permissões de aplicativos e termos de uso.

**[Conheça o site do jogo](https://thelasthumangame.github.io/)**

## Destaques

- Modo história com 7 setores e 7 chefões
- 6 heróis jogáveis, cada um com arma e golpe especial
- Até 4 jogadores na mesma rede local
- Evolução de atributos e 3 finais
- Ranking de tempo
- Teclado, controle e toque

## Imagens

| | |
|---|---|
| ![Setor 1](loja/capturas/setor1.png) | ![Setor 4](loja/capturas/setor4.png) |
| ![Chefe 2](loja/capturas/chefe2.png) | ![Chefe 7](loja/capturas/chefe7.png) |

## Como foi feito

- JavaScript e Canvas, sem motor de jogo pronto
- WebSocket para o multijogador em rede local
- Electron para a versão Windows e Capacitor para a versão Android
- Supabase para o ranking online
- Testes automáticos em Node.js

## Como executar

Para jogar no navegador, abra `index.html`. Para a versão de computador, com Node.js instalado:

```bash
npm install
npm run jogar
```

Para rodar os testes:

```bash
npm test
```

Controles, multijogador, ranking e geração do `.exe` e do `.apk` estão no [guia completo](GUIA.md).

## Autor

Carlos Daniel Araújo Santos ([LinkedIn](https://www.linkedin.com/in/carlos-daniel-133740302/))
