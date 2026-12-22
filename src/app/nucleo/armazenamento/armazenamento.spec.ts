import { beforeEach, describe, expect, it } from 'vitest';
import { ArmazenamentoLocal } from './armazenamento';
import { Prioridade, Status } from '../modelos/tipos';
import type { DadosTarefa } from '../modelos/tipos';
import { ehDadosTarefa } from '../modelos/validacao';

const CHAVE = 'tarefas-teste';

const tarefaValida: DadosTarefa = {
  id: '1',
  titulo: 'Estudar decorators',
  prioridade: Prioridade.Alta,
  status: Status.Pendente,
  prazo: '2026-12-05',
  etiquetas: ['faculdade'],
  estimativaMin: null,
  criadaEm: '2026-12-01T12:00:00.000Z',
};

describe('ArmazenamentoLocal', () => {
  const armazenamento = new ArmazenamentoLocal(CHAVE, ehDadosTarefa);

  beforeEach(() => {
    localStorage.clear();
  });

  it('começa vazio', () => {
    expect(armazenamento.carregar()).toEqual([]);
  });

  it('salva e carrega as tarefas', () => {
    armazenamento.salvar([tarefaValida]);
    expect(armazenamento.carregar()).toEqual([tarefaValida]);
  });

  it('descarta itens com formato errado', () => {
    const invalidos = [
      { ...tarefaValida, prioridade: 7 },
      { ...tarefaValida, status: 'arquivada' },
      { ...tarefaValida, prazo: '2026-02-30' },
      { ...tarefaValida, etiquetas: [1] },
      { ...tarefaValida, estimativaMin: 0 },
      { ...tarefaValida, estimativaMin: 'muito' },
      { ...tarefaValida, dia: '2026-13-01' },
      'texto solto',
    ];
    localStorage.setItem(CHAVE, JSON.stringify([tarefaValida, ...invalidos]));
    expect(armazenamento.carregar()).toEqual([tarefaValida]);
  });

  it('não quebra com JSON corrompido ou que não é lista', () => {
    localStorage.setItem(CHAVE, '{quebrado');
    expect(armazenamento.carregar()).toEqual([]);
    localStorage.setItem(CHAVE, JSON.stringify(tarefaValida));
    expect(armazenamento.carregar()).toEqual([]);
  });
});
