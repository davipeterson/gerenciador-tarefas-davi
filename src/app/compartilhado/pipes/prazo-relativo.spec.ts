import { describe, expect, it } from 'vitest';
import { PrazoRelativoPipe } from './prazo-relativo';

describe('PrazoRelativoPipe', () => {
  const pipe = new PrazoRelativoPipe();
  const hoje = '2026-12-15';

  it('descreve prazos futuros', () => {
    expect(pipe.transform('2026-12-15', hoje)).toBe('vence hoje');
    expect(pipe.transform('2026-12-16', hoje)).toBe('vence amanhã');
    expect(pipe.transform('2026-12-20', hoje)).toBe('vence em 5 dias');
  });

  it('descreve prazos vencidos, com singular e plural', () => {
    expect(pipe.transform('2026-12-14', hoje)).toBe('atrasada há 1 dia');
    expect(pipe.transform('2026-12-10', hoje)).toBe('atrasada há 5 dias');
  });

  it('avisa quando não há prazo', () => {
    expect(pipe.transform(null, hoje)).toBe('sem prazo');
  });
});
