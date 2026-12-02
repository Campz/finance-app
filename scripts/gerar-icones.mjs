// Gera os ícones do app a partir de assets/images/marca-f.svg: F branco sobre
// o gradiente verde do login. Rode após mudar a marca:
//   npm i --no-save sharp@0.34.3 && node scripts/gerar-icones.mjs
// (ou aponte SHARP_PATH para um sharp instalado fora do projeto).
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP_PATH ?? 'sharp');

const raiz = new URL('../', import.meta.url);
const marca = readFileSync(new URL('assets/images/marca-f.svg', raiz), 'utf8');
const caminhos = [...marca.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);

// Mesmo gradiente de `gradienteLogin` em src/components/tema.ts.
const paradas = [
  ['#10B981', 0],
  ['#059669', 12],
  ['#047857', 36],
  ['#065F46', 100],
];
const gradiente = `<linearGradient id="g" x1="0" y1="0" x2="0.36" y2="1">${paradas
  .map(([cor, p]) => `<stop offset="${p}%" stop-color="${cor}"/>`)
  .join('')}</linearGradient>`;

/** SVG quadrado com o F centralizado ocupando `escala` da altura. */
function svg({ tamanho, escala, fundo = true, raio = 0, cor = '#FFFFFF' }) {
  const altura = tamanho * escala;
  const largura = (altura * 100) / 120;
  const x = (tamanho - largura) / 2;
  const y = (tamanho - altura) / 2;
  const f = caminhos.map((d) => `<path d="${d}" fill="${cor}"/>`).join('');
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}">` +
      `<defs>${gradiente}</defs>` +
      (fundo
        ? `<rect width="${tamanho}" height="${tamanho}" rx="${raio}" fill="url(#g)"/>`
        : '') +
      `<g transform="translate(${x} ${y}) scale(${altura / 120})">${f}</g></svg>`,
  );
}

const saidas = [
  // Ícone geral (Expo usa para Android legado e web).
  ['assets/images/icon.png', { tamanho: 1024, escala: 0.5 }],
  // Adaptive icon: fundo e frente separados; a frente fica na zona segura.
  ['assets/images/android-icon-background.png', { tamanho: 512, escala: 0 }],
  [
    'assets/images/android-icon-foreground.png',
    { tamanho: 512, escala: 0.36, fundo: false },
  ],
  [
    'assets/images/android-icon-monochrome.png',
    { tamanho: 432, escala: 0.36, fundo: false },
  ],
  ['assets/images/favicon.png', { tamanho: 48, escala: 0.6, raio: 10 }],
  [
    'assets/images/splash-icon.png',
    { tamanho: 288, escala: 0.7, fundo: false },
  ],
];

for (const [arquivo, opcoes] of saidas) {
  await sharp(svg(opcoes)).png().toFile(new URL(arquivo, raiz).pathname);
  console.log('gerado', arquivo);
}
