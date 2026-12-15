import { normalizarEtiquetas, validarTitulo } from '../utils/tarefas';
import { Status, falha, sucesso } from './tipos';
import type { DadosTarefa, DataISO, NovaTarefa, Prioridade, Resultado } from './tipos';

/**
 * Imutável: alternarStatus() devolve uma nova Tarefa. O Signal só avisa a tela
 * quando a referência muda, e uma tarefa alterada no lugar passaria despercebida.
 */
export class Tarefa {
  readonly id: string;
  readonly titulo: string;
  readonly criadaEm: string;
  readonly prioridade: Prioridade;
  readonly prazo: DataISO | null;
  readonly etiquetas: readonly string[];
  readonly status: Status;

  /** Privado: toda tarefa nasce por criar() ou restaurar(), então sempre tem título válido. */
  private constructor(dados: DadosTarefa) {
    this.id = dados.id;
    this.titulo = dados.titulo;
    this.criadaEm = dados.criadaEm;
    this.prioridade = dados.prioridade;
    this.prazo = dados.prazo;
    this.etiquetas = dados.etiquetas;
    this.status = dados.status;
  }

  static criar(nova: NovaTarefa): Resultado<Tarefa> {
    const titulo = validarTitulo(nova.titulo);
    if (!titulo.ok) return falha(titulo.erro);

    return sucesso(
      new Tarefa({
        id: crypto.randomUUID(),
        titulo: titulo.valor,
        prioridade: nova.prioridade,
        status: Status.Pendente,
        prazo: nova.prazo ?? null,
        etiquetas: normalizarEtiquetas((nova.etiquetas ?? []).join(' ')),
        criadaEm: new Date().toISOString(),
      }),
    );
  }

  /** Recria a tarefa a partir de dados já validados (armazenamento ou histórico). */
  static restaurar(dados: DadosTarefa): Tarefa {
    return new Tarefa(dados);
  }

  get concluida(): boolean {
    return this.status === Status.Concluida;
  }

  alternarStatus(): Tarefa {
    const status = this.concluida ? Status.Pendente : Status.Concluida;
    return new Tarefa({ ...this.toJSON(), status });
  }

  toJSON(): DadosTarefa {
    return {
      id: this.id,
      titulo: this.titulo,
      prioridade: this.prioridade,
      status: this.status,
      prazo: this.prazo,
      etiquetas: this.etiquetas,
      criadaEm: this.criadaEm,
    };
  }
}
