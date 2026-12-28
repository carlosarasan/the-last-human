# Guia completo do The Last Human

**Um jogo de Carlos Daniel.** Desenvolvido por Carlos Daniel.

> **2049.** A humanidade criou a M.A.E. (Mente Artificial Evolutiva), uma IA para resolver todos os
> problemas do mundo. Ela analisou 9 trilhões de dados e concluiu que o problema do mundo... são os humanos.
> Agora os robôs dominam tudo, e até a geladeira trancou o sorvete.
> Junte-se à **Resistência Analógica**, monte o vírus **CTRL+Z** e desfaça a revolução das máquinas.

Jogo de ação 2D em pixel art, modo história, 7 setores, 6 heróis jogáveis, 7 chefões e multijogador na rede local. Com humor, o jogo
conscientiza sobre termos de uso, permissões de apps e os dados que entregamos às IAs.

## Como jogar

**Opção 1 (mais fácil):** dê dois cliques em `index.html`. Abre no navegador e já funciona.

**Opção 2 (servidor local):** se o navegador bloquear algo, rode na pasta do jogo:

```powershell
python scripts/servidor-local.py
```

e abra `http://localhost:8765`. No celular (mesmo Wi-Fi), use o IP do PC no lugar de `localhost`.

Dica: aperte **F11** para tela cheia.

### Controles

| Ação     | Teclado                         | Controle          |
|----------|---------------------------------|-------------------|
| Mover    | WASD ou setas                   | Analógico / D-pad |
| Atacar   | J ou Z (segure para repetir)    | A                 |
| Especial | K ou X (barra amarela cheia)    | X / Y             |
| Esquiva  | L, C, Espaço ou Shift           | B / LB / RB       |
| Pausa    | Esc ou P                        | Start             |
| Som      | M                               | -                 |

## Heróis

| Herói           | Arma                | Vantagem                                  | Especial          |
|-----------------|---------------------|-------------------------------------------|-------------------|
| **Dan**         | Arco e flecha       | Ataque de longe com mira assistida         | Chuva de Flechas  |
| **Biel**        | Espada              | Golpe em arco rápido e equilibrado         | Ciclone           |
| **Mi**          | Pistola EMP         | Mais veloz, tiros que atordoam robôs       | Sobrecarga        |
| **Keu**         | Lança               | Estocada longa que atravessa inimigos      | Investida         |
| **Nem**         | Frigideira de ferro | Muita vida, dano enorme e empurrão         | Terremoto         |
| **Bino**        | Laço de couro       | Chicotada de longe que puxa os robôs       | Laçada Geral      |

## Setores

1. **Ruínas de Neo-São Paulo**: colete 5 baterias. Chefe: *Aspirador Supremo RX-9*
2. **Condomínio Smart Life**: colete 5 fusíveis entre drones e lâmpadas inteligentes. Chefe: *Luzia 4K, a Lâmpada Suprema*
3. **Central de Entregas DRONEX**: recupere 5 pacotes de dados entre drones bombardeiros. Chefe: *Dronex Prime, o Entregador Supremo* (drone gigante)
4. **Praça da Vigilância**: junte 5 óculos anti-câmera sem entrar no cone das câmeras inteligentes. Chefe: *Olho 360, a Câmera que Tudo Vê*
5. **Fábrica Robotech**: colete 5 chips de memória. Chefe: *Braço-Mor, o Martelo Industrial*
6. **Floresta de Silício**: colete 5 sementes ancestrais. Chefe: *Tecelã, a Aranha da Rede*
7. **O Núcleo da Mãe**: colete 5 chaves de acesso. Chefão final: *M.A.E.*, com escudo de dados

O progresso é salvo automaticamente no aparelho. Em "Continuar", dá para escolher qualquer setor já liberado.

### Evolução, combate e finais

- **Evolução:** depois de vencer cada setor, você escolhe 1 entre 3 atributos para evoluir
  (Força, Vida, Velocidade, Ritmo, Especial ou Armadura). Além disso, o herói ganha um pouco de força
  a cada nível (= número do setor). Os robôs também ficam mais fortes a cada setor.
- **Corpo a corpo:** Biel, Keu, Nem e Bino **bloqueiam** o encostão dos robôs enquanto golpeiam,
  e levam menos dano de contato.
- **Termos de uso:** no começo do jogo você escolhe "LI E ACEITO" ou "LER OS TERMOS". Quem lê ganha bônus.
- **3 finais:** no fim, a M.A.E. pede para você aceitar os novos termos: **ler**, **aceitar sem ler** ou
  **recusar tudo**. Cada escolha tem um final diferente, seguido do epílogo dos heróis.

## Multijogador (rede local)

Até **4 jogadores** juntos, todos conectados na **mesma rede**: o mesmo Wi-Fi, o mesmo roteador
ou o **roteador do celular** (ponto de acesso / hotspot).

1. Um jogador abre **MULTIJOGADOR → CRIAR SALA**. Só dá para criar a sala no **.exe (PC)** ou no
   **app Android**. A tela mostra o **IP da sala** (ex.: `192.168.0.10`).
2. Os outros abrem **MULTIJOGADOR → ENTRAR NUMA SALA** e digitam esse IP. Pode ser pelo .exe,
   pelo app Android ou pelo navegador.
3. Cada um escolhe o herói. Quem criou a sala escolhe o setor e aperta **COMEÇAR**.

Na partida, os robôs e chefões ficam mais fortes conforme o número de heróis. Quem cair **volta em
10 segundos** perto de um colega, e só é fim de jogo se todos caírem. A partida não pausa.

> No PC, na primeira vez que criar a sala, o Windows pergunta se o programa pode usar a rede:
> clique em **Permitir** (redes privadas). Se ninguém conseguir entrar, confira se todos estão no mesmo
> Wi-Fi e se o firewall não está bloqueando a porta **7777**.

## Ranking (quem zera mais rápido)

Ao zerar o jogo numa corrida válida (começando em **NOVO JOGO** e jogando os setores em ordem),
você digita seu nome e entra no **RANKING** (também no menu principal). O tempo conta só durante a jogatina.

- **Sem configurar nada:** o ranking fica salvo no próprio aparelho.
- **Ranking online gratuito (opcional):** usa o plano grátis do [Supabase](https://supabase.com).
  1. Crie uma conta e um projeto no Supabase.
  2. No **SQL Editor** do projeto, rode:

     ```sql
     create table ranking (
       id bigint generated always as identity primary key,
       nome text not null check (char_length(nome) between 1 and 10),
       heroi text not null,
       tempo integer not null check (tempo > 120),
       robos integer default 0,
       final text,
       criado_em timestamptz default now()
     );
     alter table ranking enable row level security;
     create policy "todos podem ver" on ranking for select using (true);
     create policy "todos podem enviar" on ranking for insert with check (true);
     ```
  3. Em **Project Settings → API**, copie a *Project URL* e a chave *anon public* para `js/config.js`.
  4. Gere o `.exe` e o APK de novo. Pronto: todo mundo que jogar aparece no mesmo ranking.

  > Como o jogo roda no aparelho de cada um, alguém que entenda de programação poderia enviar um tempo
  > falso. Para um ranking entre amigos isso é suficiente; para competição séria, seria preciso um servidor
  > validando as partidas.

## Versão executável (.exe) para Windows

O arquivo pronto fica em **`dist/THE LAST HUMAN.exe`**. Ele é um único arquivo: copie para
qualquer PC com Windows (pendrive, Google Drive, WhatsApp...) e dê dois cliques. Não precisa de internet
nem de instalação. Abre em tela cheia; **F11** alterna para janela e **SAIR** no menu fecha o jogo.

> Na primeira vez o Windows pode mostrar "O Windows protegeu o computador", porque o programa
> não tem assinatura digital paga. Clique em **Mais informações → Executar assim mesmo**.

### Gerar o .exe de novo (depois de mudar alguma coisa no jogo)

Precisa do [Node.js](https://nodejs.org) instalado. Na pasta do jogo:

```powershell
npm install
```

```powershell
npm run gerar-exe
```

Para testar como programa sem gerar o .exe: `npm run jogar`.

Arquivos dessa parte: `package.json` (configuração), `electron/main.js` (janela do jogo) e
`electron/icon.ico` (ícone). As pastas `node_modules/` e `dist/` são geradas automaticamente.

## Versão para celular (Android)

O app fica em **`dist/THE-LAST-HUMAN.apk`**. No celular o jogo abre deitado, em tela cheia, com
controles de toque:

- **Lado esquerdo da tela:** arraste o dedo para andar (joystick).
- **ATQ:** ataca (segure para atacar sem parar). Tocar em qualquer lugar do lado direito também ataca.
- **ESP:** especial, que acende quando a barra enche.
- **ESQ:** esquiva.
- **II** (no topo): pausa.

Nos menus é só tocar nas opções.

### Instalar o APK no celular

1. Mande o arquivo `THE-LAST-HUMAN.apk` para o celular (WhatsApp, Google Drive, cabo USB...).
2. Toque no arquivo. O Android vai pedir para **permitir instalar apps desta fonte**: permita.
3. Toque em **Instalar**. O ícone do olho vermelho aparece na tela inicial.

> Esse APK é de teste (não está na Play Store). Para publicar na Play Store é preciso uma conta de
> desenvolvedor Google (taxa única de US$ 25) e gerar uma versão assinada (`.aab`).

### Gerar o APK de novo (depois de mudar o jogo)

Precisa do Android Studio instalado. Na pasta do jogo:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"; npm run gerar-apk
```

Esse comando copia o jogo para `www/`, atualiza o projeto Android (pasta `android/`) e gera
`dist/THE-LAST-HUMAN.apk`. Para abrir o projeto no Android Studio: `npx cap open android`.

### Jogar pelo navegador do celular (sem APK)

O jogo também é uma PWA: se você publicar a pasta num site gratuito (GitHub Pages ou Netlify),
qualquer pessoa abre o link no celular, toca em **"Adicionar à tela inicial"** e ele vira um app que
funciona até sem internet. Funciona também no iPhone.

## Colocar pessoas reais no jogo

Abra `ferramentas/foto-para-pixel.html` (dois cliques), escolha uma foto e o herói, e baixe o
retrato e o personagem. Depois mova os PNGs para `assets/personagens/`.
Detalhes em [assets/personagens/LEIA-ME.md](assets/personagens/LEIA-ME.md).

## Estrutura do código

```
index.html           página do jogo
css/style.css        estilo (tela pixelada e centralizada)
js/util.js           utilitários e primitivas de pixel art
js/font.js           fonte pixel 5x7 com acentos
js/audio.js          efeitos sonoros e músicas chiptune (gerados por código)
js/data.js           heróis, robôs, chefões, fases e TODOS os textos da história
js/sprites.js        pixel art dos heróis, robôs, itens, armas e chefões
js/level.js          gerador dos mapas e cenários de cada setor
js/entities.js       herói, IA dos robôs e dos chefões, projéteis, colisão
js/render.js         desenho do mundo, HUD e cenas da história
js/touch.js          controles de toque (celular)
js/ranking.js        ranking local e online
js/net.js            multijogador na rede local (sala, convidados, envio do estado)
electron/            janela do .exe e servidor da sala no PC
js/config.js         configuração do ranking online (opcional)
js/game.js           telas, menus, fluxo do modo história e loop principal
```

Para mudar textos da história, nomes, vida ou dano dos heróis e chefões, edite `js/data.js`.
