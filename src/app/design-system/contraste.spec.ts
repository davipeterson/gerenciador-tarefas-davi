import { describe, expect, it } from 'vitest';
import { hexParaRgb, luminancia, razaoContraste } from './contraste';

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
