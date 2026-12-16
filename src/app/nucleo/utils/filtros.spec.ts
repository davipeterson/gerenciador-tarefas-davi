import { describe, expect, it } from 'vitest';
import { Status } from '../modelos/tipos';
import { combinar, criarFiltro, listarEtiquetas, porBusca } from './filtros';

const tarefas = [
  { id: 'a', titulo: 'Estudar Programação', status: Status.Pendente, etiquetas: ['faculdade'] },
  { id: 'b', titulo: 'Revisar PR do AsiApp', status: Status.Concluida, etiquetas: ['asiapp'] },
  {
    id: 'c',
    titulo: 'Reunião da Asimov',
    status: Status.Pendente,
    etiquetas: ['asimov', 'reuniao'],
  },
];

const ids = (lista: readonly { id: string }[]): string[] => lista.map((t) => t.id);

describe('filtros', () => {
  it('sem filtros, mostra tudo', () => {
    const filtro = criarFiltro({ status: 'todas', etiqueta: null, busca: '' });
    expect(ids(tarefas.filter(filtro))).toEqual(['a', 'b', 'c']);
  });

  it('combina status, etiqueta e busca', () => {
    const filtro = criarFiltro({ status: Status.Pendente, etiqueta: 'asimov', busca: 'reuniao' });
    expect(ids(tarefas.filter(filtro))).toEqual(['c']);
  });

  it('busca ignorando acentos e maiúsculas', () => {
    expect(ids(tarefas.filter(porBusca('PROGRAMACAO')))).toEqual(['a']);
  });

  it('combinar exige que o item passe em todos os predicados', () => {
    const par = (n: number): boolean => n % 2 === 0;
    const maiorQueDois = (n: number): boolean => n > 2;
    expect([1, 2, 3, 4, 6].filter(combinar(par, maiorQueDois))).toEqual([4, 6]);
  });

  it('lista as etiquetas sem repetir, em ordem alfabética', () => {
    expect(listarEtiquetas(tarefas)).toEqual(['asiapp', 'asimov', 'faculdade', 'reuniao']);
  });
});
