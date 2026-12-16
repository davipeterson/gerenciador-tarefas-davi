import { describe, expect, it } from 'vitest';
import { Prioridade, Status } from '../modelos/tipos';
import type { DataISO } from '../modelos/tipos';
import {
  descreverSituacao,
  ehDataISO,
  filtrarPorStatus,
  formatarData,
  hojeISO,
  normalizarEtiquetas,
  ordenarPorPrazo,
  ordenarPorPrioridade,
  validarEstimativa,
  situacaoDoPrazo,
  validarTitulo,
} from './tarefas';

describe('validarTitulo', () => {
  it('remove espaços extras', () => {
    expect(validarTitulo('  Estudar   generics ')).toEqual({ ok: true, valor: 'Estudar generics' });
  });

  it('recusa títulos curtos ou longos demais', () => {
    expect(validarTitulo('ab').ok).toBe(false);
    expect(validarTitulo('a'.repeat(81)).ok).toBe(false);
  });
});

describe('datas', () => {
  it('aceita apenas datas que existem', () => {
    expect(ehDataISO('2026-12-01')).toBe(true);
    expect(ehDataISO('2026-02-30')).toBe(false);
    expect(ehDataISO('01/12/2026')).toBe(false);
    expect(ehDataISO(20261201)).toBe(false);
  });

  it('formata no padrão brasileiro', () => {
    expect(formatarData('2026-12-01')).toBe('01/12/2026');
  });

  it('gera a data de hoje no fuso local', () => {
    expect(hojeISO(new Date(2026, 11, 1, 23, 30))).toBe('2026-12-01');
  });
});

describe('prazos', () => {
  const hoje: DataISO = '2026-12-01';

  it('classifica a situação do prazo', () => {
    expect(situacaoDoPrazo(null, hoje)).toBe('sem-prazo');
    expect(situacaoDoPrazo('2026-11-30', hoje)).toBe('atrasada');
    expect(situacaoDoPrazo('2026-12-01', hoje)).toBe('vence-hoje');
    expect(situacaoDoPrazo('2026-12-10', hoje)).toBe('no-prazo');
  });

  it('descreve cada situação', () => {
    expect(descreverSituacao('vence-hoje')).toBe('Vence hoje');
  });
});

describe('listas', () => {
  const itens = [
    { id: 'a', status: Status.Pendente, prioridade: Prioridade.Baixa, prazo: null },
    {
      id: 'b',
      status: Status.Concluida,
      prioridade: Prioridade.Alta,
      prazo: '2026-12-10' as DataISO,
    },
    {
      id: 'c',
      status: Status.Pendente,
      prioridade: Prioridade.Media,
      prazo: '2026-12-02' as DataISO,
    },
  ];

  it('filtra por status', () => {
    expect(filtrarPorStatus(itens, Status.Pendente).map((i) => i.id)).toEqual(['a', 'c']);
  });

  it('ordena por prioridade sem alterar a lista original', () => {
    expect(ordenarPorPrioridade(itens).map((i) => i.id)).toEqual(['b', 'c', 'a']);
    expect(itens.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('ordena por prazo deixando quem não tem prazo no fim', () => {
    expect(ordenarPorPrazo(itens).map((i) => i.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('normalizarEtiquetas', () => {
  it('aceita # e vírgulas, sem repetir', () => {
    expect(normalizarEtiquetas('#Faculdade, asimov  faculdade')).toEqual(['faculdade', 'asimov']);
  });
});

describe('validarEstimativa', () => {
  it('aceita sem estimativa e minutos inteiros de 1 a 1440', () => {
    expect(validarEstimativa(null)).toEqual({ ok: true, valor: null });
    expect(validarEstimativa(90)).toEqual({ ok: true, valor: 90 });
  });

  it('recusa zero, negativos, decimais e mais de um dia', () => {
    for (const ruim of [0, -1, 2.5, 1441]) expect(validarEstimativa(ruim).ok).toBe(false);
  });
});
