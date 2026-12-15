import { describe, expect, it } from 'vitest';
import { cssParaRgb, hexParaRgb, luminancia, nivelWcag, razaoContraste } from './contraste';

describe('hexParaRgb', () => {
  it('le cores de 6 e de 3 digitos', () => {
    expect(hexParaRgb('#7e22ce')).toEqual([126, 34, 206]);
    expect(hexParaRgb('#fff')).toEqual([255, 255, 255]);
  });

  it('recusa valores que nao sao hexadecimais', () => {
    expect(hexParaRgb('roxo')).toBeNull();
    expect(hexParaRgb('#12345')).toBeNull();
  });
});

describe('cssParaRgb', () => {
  it('le os dois formatos que o navegador devolve', () => {
    expect(cssParaRgb('rgb(15, 15, 16)')).toEqual([15, 15, 16]);
    expect(cssParaRgb('rgb(15 15 16)')).toEqual([15, 15, 16]);
    expect(cssParaRgb('rgba(255, 255, 255, 0.8)')).toEqual([255, 255, 255]);
  });

  it('devolve null para formatos que nao entende', () => {
    expect(cssParaRgb('oklch(0.5 0.2 300)')).toBeNull();
  });
});

describe('luminancia e razaoContraste', () => {
  const preto = [0, 0, 0] as const;
  const branco = [255, 255, 255] as const;

  it('segue os extremos da WCAG', () => {
    expect(luminancia(preto)).toBe(0);
    expect(luminancia(branco)).toBeCloseTo(1);
    expect(razaoContraste(preto, branco)).toBeCloseTo(21);
    expect(razaoContraste(branco, branco)).toBe(1);
  });

  it('nao depende da ordem das cores', () => {
    const roxo = [126, 34, 206] as const;
    expect(razaoContraste(roxo, branco)).toBe(razaoContraste(branco, roxo));
  });

  it('bate com um valor de referencia (#767676 no branco = 4,54:1)', () => {
    expect(razaoContraste([118, 118, 118], branco)).toBeCloseTo(4.54, 2);
  });
});

describe('nivelWcag', () => {
  it('classifica pelos limites de 3, 4,5 e 7', () => {
    expect(nivelWcag(21)).toBe('AAA');
    expect(nivelWcag(7)).toBe('AAA');
    expect(nivelWcag(4.5)).toBe('AA');
    expect(nivelWcag(3)).toBe('AA texto grande');
    expect(nivelWcag(2.99)).toBe('reprovado');
  });
});
