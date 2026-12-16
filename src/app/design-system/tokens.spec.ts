import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hexParaRgb, razaoContraste, type Rgb } from './contraste';
import { PARES } from './pares';

const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const tokens = new Map(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[\da-f]{3,6});/gi)].map(
    ([, nome = '', valor = '']) => [nome, valor] as const,
  ),
);

function cor(nome: string): Rgb {
  const rgb = hexParaRgb(tokens.get(nome) ?? '');
  if (!rgb) throw new Error(`Token --color-${nome} nao existe no tokens.css`);
  return rgb;
}

describe('tokens de cor', () => {
  it('foram lidos do tokens.css', () => {
    expect(tokens.size).toBeGreaterThanOrEqual(15);
  });

  for (const tema of ['escuro', 'claro'] as const) {
    describe(`tema ${tema}`, () => {
      for (const par of PARES[tema]) {
        it(`${par.papel} (${par.texto} sobre ${par.fundo}) passa no AA`, () => {
          expect(razaoContraste(cor(par.texto), cor(par.fundo))).toBeGreaterThanOrEqual(4.5);
        });
      }
    });
  }
});
