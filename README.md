# MTG Utils

Utilitários de mesa para Magic: The Gathering — contador de pontos de vida para
até 6 jogadores, rolagem de dados e cara ou coroa. Feito para ser usado no
celular, apoiado no meio da mesa.

## Funcionalidades

- **Contador de vida** — cada jogador vira um card com a vida no centro. Toque
  na metade esquerda para tirar 1 e na direita para somar 1; segure para
  repetir rapidamente. Botões de ±10, ±5, ±2 e um valor personalizado.
- **Vida inicial por jogador** — 20, 40 (Commander) ou um número qualquer.
- **Modo mesa** — em telas de toque, os cards do lado oposto giram 180° para
  quem está sentado de frente. No desktop (mouse) nada gira. O tabuleiro se
  reorganiza sozinho entre retrato e paisagem.
- **Dados em 3D** — d4, d6, d8, d10, d12 e d20 são sólidos de verdade,
  montados em CSS 3D a partir da geometria (faces numeradas, opostas somando
  n+1). O dado tomba por 1 segundo e para com a face sorteada de frente.
- **Cara ou coroa** — moeda cilíndrica com espessura e borda serrilhada.
- **Quem começa** — sorteia aleatoriamente o jogador inicial.
- **Contadores de veneno**, estado de derrota, cores por identidade de mana.
- A partida é salva no `localStorage` e a tela não apaga durante o jogo
  (Screen Wake Lock, onde houver suporte).

## Stack

| Peça | Escolha | Motivo |
| --- | --- | --- |
| UI | [Preact](https://preactjs.com) | Estado reativo de verdade (lista de jogadores, grid dinâmico, modais) em ~4 kB |
| Estilo | [Tailwind CSS v4](https://tailwindcss.com) | Mobile-first, via plugin nativo do Vite |
| 3D | CSS `transform-style: preserve-3d` | Sólidos reais sem WebGL nem dependência nova |
| Animação | [anime.js v5](https://animejs.com) | Tombo do dado e flip da moeda |
| Build | [Vite](https://vite.dev) | Saída estática pura |

O bundle final fica em torno de 31 kB com gzip.

## Rodando localmente

```bash
npm install
npm run dev
```

Outros scripts: `npm run build`, `npm run preview`, `npm run typecheck`.

## Deploy na Vercel

O projeto é um site estático, sem backend nem variáveis de ambiente.

```bash
npx vercel
```

Ou conecte o repositório no painel da Vercel — o `vercel.json` já define build
(`npm run build`), diretório de saída (`dist`) e o fallback de SPA.
