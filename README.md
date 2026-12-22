# Malta UX: Roleta não aprovada

Projeto para o concurso de pior UX. Vite + React + TypeScript.

Um input de placa Mercosul (`ABC1D23`) em que cada caractere precisa ser ganho na roleta, com dinheiro fictício. As regras, chances e valores ficam em `src/game.ts`.

A música e os efeitos são sintetizados com Web Audio em `src/som.ts`, sem arquivos de áudio. Começam no primeiro clique, porque os navegadores bloqueiam som antes disso.

**Spoiler:** as chances reais estão nos Termos, o botão logo abaixo da roleta. Não conte para quem for jogar.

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
