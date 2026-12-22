# Malta UX: Roleta não aprovada

Projeto para o concurso de pior UX. Vite + React + TypeScript.

Um input de placa Mercosul (`ABC1D23`) em que cada caractere precisa ser ganho na roleta, com dinheiro fictício. As regras, chances e valores ficam em `src/game.ts`.

**Spoiler:** as chances reais estão nos Termos, o link quase invisível no rodapé. Não conte para quem for jogar.

## Rodar local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

Importe o repositório na Vercel (https://vercel.com/new). Framework detectado automaticamente como Vite, sem configuração extra. Cada push na `main` gera deploy de produção; cada PR gera preview.
