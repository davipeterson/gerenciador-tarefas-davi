import { Injectable, computed, inject, signal } from '@angular/core';
import { ARMAZENAMENTO_TAREFAS } from './armazenamento/armazenamento.token';
import { inverter } from './historico/acoes';
import type { Acao } from './historico/acoes';
import { Pilha } from './historico/pilha';
import { Tarefa } from './modelos/tarefa';
import type { DataISO, NovaTarefa, Resultado } from './modelos/tipos';
import { listarEtiquetas } from './utils/filtros';
import { garantirExaustivo } from './utils/tarefas';

/** Estado compartilhado entre as rotas. Cada mudança vira uma Acao, o que permite desfazer. */
@Injectable({ providedIn: 'root' })
export class TarefasStore {
  private readonly armazenamento = inject(ARMAZENAMENTO_TAREFAS);
  private readonly pilhaDesfazer = new Pilha<Acao>();
  private readonly pilhaRefazer = new Pilha<Acao>();
  private readonly lista = signal<readonly Tarefa[]>(
    this.armazenamento.carregar().map((dados) => Tarefa.restaurar(dados)),
  );
  private readonly qtdDesfazer = signal(0);
  private readonly qtdRefazer = signal(0);

  readonly tarefas = this.lista.asReadonly();
  readonly etiquetas = computed(() => listarEtiquetas(this.lista()));
  readonly contagem = computed(() => {
    const tarefas = this.lista();
    const concluidas = tarefas.filter((tarefa) => tarefa.concluida).length;
    return { todas: tarefas.length, pendente: tarefas.length - concluidas, concluida: concluidas };
  });
  readonly podeDesfazer = computed(() => this.qtdDesfazer() > 0);
  readonly podeRefazer = computed(() => this.qtdRefazer() > 0);

  buscar(id: string): Tarefa | undefined {
    return this.lista().find((tarefa) => tarefa.id === id);
  }

  criar(nova: NovaTarefa): Resultado<Tarefa> {
    const resultado = Tarefa.criar(nova);
    if (resultado.ok) {
      this.registrar({ tipo: 'criar', tarefa: resultado.valor.toJSON(), posicao: 0 });
    }
    return resultado;
  }

  alternarStatus(id: string): boolean {
    if (this.buscar(id) === undefined) return false;
    this.registrar({ tipo: 'alternar-status', id });
    return true;
  }

  mover(id: string, para: DataISO | null): boolean {
    const tarefa = this.buscar(id);
    if (tarefa === undefined || tarefa.dia === para) return false;
    this.registrar({ tipo: 'mover', id, de: tarefa.dia, para });
    return true;
  }

  remover(id: string): boolean {
    const posicao = this.lista().findIndex((tarefa) => tarefa.id === id);
    const tarefa = this.lista()[posicao];
    if (tarefa === undefined) return false;
    this.registrar({ tipo: 'remover', tarefa: tarefa.toJSON(), posicao });
    return true;
  }

  desfazer(): boolean {
    const acao = this.pilhaDesfazer.desempilhar();
    if (acao === undefined) return false;
    this.aplicar(inverter(acao));
    this.pilhaRefazer.empilhar(acao);
    this.sincronizarHistorico();
    return true;
  }

  refazer(): boolean {
    const acao = this.pilhaRefazer.desempilhar();
    if (acao === undefined) return false;
    this.aplicar(acao);
    this.pilhaDesfazer.empilhar(acao);
    this.sincronizarHistorico();
    return true;
  }

  /** Toda ação nova limpa o "refazer", como em qualquer editor. */
  private registrar(acao: Acao): void {
    this.aplicar(acao);
    this.pilhaDesfazer.empilhar(acao);
    this.pilhaRefazer.limpar();
    this.sincronizarHistorico();
  }

  private aplicar(acao: Acao): void {
    switch (acao.tipo) {
      case 'criar':
        this.lista.update((tarefas) => [
          ...tarefas.slice(0, acao.posicao),
          Tarefa.restaurar(acao.tarefa),
          ...tarefas.slice(acao.posicao),
        ]);
        break;
      case 'remover':
        this.lista.update((tarefas) => tarefas.filter((tarefa) => tarefa.id !== acao.tarefa.id));
        break;
      case 'alternar-status':
        this.lista.update((tarefas) =>
          tarefas.map((tarefa) => (tarefa.id === acao.id ? tarefa.alternarStatus() : tarefa)),
        );
        break;
      case 'mover':
        this.lista.update((tarefas) =>
          tarefas.map((tarefa) => (tarefa.id === acao.id ? tarefa.moverPara(acao.para) : tarefa)),
        );
        break;
      default:
        garantirExaustivo(acao);
    }
    this.armazenamento.salvar(this.lista().map((tarefa) => tarefa.toJSON()));
  }

  private sincronizarHistorico(): void {
    this.qtdDesfazer.set(this.pilhaDesfazer.tamanho);
    this.qtdRefazer.set(this.pilhaRefazer.tamanho);
  }
}
