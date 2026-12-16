export type Rgb = readonly [number, number, number];

export type NivelWcag = 'AAA' | 'AA' | 'AA texto grande' | 'reprovado';

export function hexParaRgb(hex: string): Rgb | null {
  const limpo = hex.trim().replace(/^#/, '');
  const completo = limpo.length === 3 ? limpo.replace(/./g, '$&$&') : limpo;
  if (!/^[\da-f]{6}$/i.test(completo)) return null;
  const valor = Number.parseInt(completo, 16);
  return [(valor >> 16) & 255, (valor >> 8) & 255, valor & 255];
}

// Formato devolvido pelo getComputedStyle
export function cssParaRgb(cor: string): Rgb | null {
  const partes = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(cor);
  if (!partes) return null;
  return [Number(partes[1]), Number(partes[2]), Number(partes[3])];
}

// Luminancia relativa da WCAG 2.2
export function luminancia([r, g, b]: Rgb): number {
  const linear = (canal: number): number => {
    const c = canal / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function razaoContraste(a: Rgb, b: Rgb): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function nivelWcag(razao: number): NivelWcag {
  if (razao >= 7) return 'AAA';
  if (razao >= 4.5) return 'AA';
  if (razao >= 3) return 'AA texto grande';
  return 'reprovado';
}
