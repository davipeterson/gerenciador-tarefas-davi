import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ArmazenamentoEmMemoria } from './armazenamento/armazenamento';
import { ARMAZENAMENTO_TAREFAS } from './armazenamento/armazenamento.token';
import { Prioridade, Status } from './modelos/tipos';
import type { DadosTarefa } from './modelos/tipos';
import { TarefasStore } from './tarefas.store';

function montar(inicial: DadosTarefa[] = []): {
  store: TarefasStore;
  armazenamento: ArmazenamentoEmMemoria<DadosTarefa>;
} {
  const armazenamento = new ArmazenamentoEmMemoria<DadosTarefa>(inicial);
  TestBed.configureTestingModule({
    providers: [{ provide: ARMAZENAMENTO_TAREFAS, useValue: armazenamento }],
  });
  return { store: TestBed.inject(TarefasStore), armazenamento };
}

function criar(store: TarefasStore, titulo: string): string {
  const resultado = store.criar({ titulo, prioridade: Prioridade.Media });
  if (!resultado.ok) throw new Error(resultado.erro);
  return resultado.valor.id;
}

describe('TarefasStore', () => {
  let store: TarefasStore;
  let armazenamento: ArmazenamentoEmMemoria<DadosTarefa>;

  beforeEach(() => {
    ({ store, armazenamento } = montar());
  });

  it('começa vazio e conta as tarefas por status', () => {
    expect(store.contagem()).toEqual({ todas: 0, pendente: 0, concluida: 0 });

    const id = criar(store, 'Estudar rotas');
    criar(store, 'Escrever README');
    store.alternarStatus(id);

    expect(store.contagem()).toEqual({ todas: 2, pendente: 1, concluida: 1 });
  });

  it('não cria tarefa com título inválido', () => {
    const resultado = store.criar({ titulo: 'ab', prioridade: Prioridade.Baixa });

    expect(resultado.ok).toBe(false);
    expect(store.tarefas()).toHaveLength(0);
  });

  it('conclui e remove pelo id, e avisa quando o id não existe', () => {
    const id = criar(store, 'Gravar vídeo');

    expect(store.alternarStatus(id)).toBe(true);
    expect(store.buscar(id)?.status).toBe(Status.Concluida);
    expect(store.remover(id)).toBe(true);
    expect(store.buscar(id)).toBeUndefined();
    expect(store.alternarStatus('inexistente')).toBe(false);
    expect(store.remover('inexistente')).toBe(false);
  });

  it('troca a referência da lista a cada mudança, para o Signal avisar a tela', () => {
    const id = criar(store, 'Revisar PR');
    const antes = store.tarefas();

    store.alternarStatus(id);

    expect(store.tarefas()).not.toBe(antes);
  });

  it('desfaz e refaz criar, concluir e remover', () => {
    const id = criar(store, 'Fazer deploy');
    store.alternarStatus(id);
    store.remover(id);

    store.desfazer();
    expect(store.buscar(id)?.status).toBe(Status.Concluida);
    store.desfazer();
    expect(store.buscar(id)?.status).toBe(Status.Pendente);
    store.desfazer();
    expect(store.tarefas()).toHaveLength(0);
    expect(store.podeDesfazer()).toBe(false);

    store.refazer();
    expect(store.buscar(id)).toBeDefined();
    expect(store.podeRefazer()).toBe(true);
  });

  it('move para um dia, ignora o mesmo dia e desfaz a mudança', () => {
    const id = criar(store, 'Estudar RxJS');

    expect(store.mover(id, '2026-12-28')).toBe(true);
    expect(store.mover(id, '2026-12-28')).toBe(false);
    store.mover(id, '2026-12-29');
    store.desfazer();
    expect(store.buscar(id)?.dia).toBe('2026-12-28');
    store.desfazer();
    expect(store.buscar(id)?.dia).toBeNull();
  });

  it('limpa o refazer quando uma ação nova acontece', () => {
    criar(store, 'Primeira tarefa');
    store.desfazer();
    expect(store.podeRefazer()).toBe(true);

    criar(store, 'Segunda tarefa');

    expect(store.podeRefazer()).toBe(false);
  });

  it('desfazer e refazer sem histórico não fazem nada', () => {
    expect(store.desfazer()).toBe(false);
    expect(store.refazer()).toBe(false);
  });

  it('salva no armazenamento a cada mudança e lê o que já estava salvo', () => {
    const id = criar(store, 'Persistir dados');
    expect(armazenamento.carregar().map((dados) => dados.id)).toEqual([id]);

    TestBed.resetTestingModule();
    const { store: outro } = montar(armazenamento.carregar());
    expect(outro.buscar(id)?.titulo).toBe('Persistir dados');
  });

  it('lista as etiquetas sem repetir', () => {
    store.criar({ titulo: 'Tarefa um', prioridade: Prioridade.Baixa, etiquetas: ['faculdade'] });
    store.criar({
      titulo: 'Tarefa dois',
      prioridade: Prioridade.Baixa,
      etiquetas: ['faculdade', 'asimov'],
    });

    expect(store.etiquetas()).toEqual(['asimov', 'faculdade']);
  });
});
