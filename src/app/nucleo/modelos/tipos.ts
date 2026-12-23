export enum Status {
  Pendente = 'pendente',
  Concluida = 'concluida',
}

export enum Prioridade {
  Baixa = 1,
  Media = 2,
  Alta = 3,
}

/** Data no formato AAAA-MM-DD, sem horário, para o prazo não mudar com o fuso. */
export type DataISO = `${number}-${number}-${number}`;

export type SituacaoPrazo = 'sem-prazo' | 'atrasada' | 'vence-hoje' | 'no-prazo';

/** Formato salvo no localStorage: só dados, sem métodos. */
export interface DadosTarefa {
  readonly id: string;
  readonly titulo: string;
  readonly prioridade: Prioridade;
  readonly status: Status;
  readonly prazo: DataISO | null;
  readonly etiquetas: readonly string[];
  /** Tempo estimado em minutos. Sem estimativa, a tarefa fica fora do cálculo de carga. */
  readonly estimativaMin: number | null;
  /** Dia em que a pessoa pretende fazer a tarefa. Opcional: as salvas na semana 5 não têm. */
  readonly dia?: DataISO | null;
  readonly criadaEm: string;
}

/** O que o usuário informa ao criar uma tarefa. */
export interface NovaTarefa {
  titulo: string;
  prioridade: Prioridade;
  prazo?: DataISO | null;
  etiquetas?: readonly string[];
  estimativaMin?: number | null;
}

/** Resultado de uma operação que pode falhar, sem usar exceções. */
export type Resultado<T, E = string> = { ok: true; valor: T } | { ok: false; erro: E };

export const sucesso = <T>(valor: T): Resultado<T, never> => ({ ok: true, valor });
export const falha = <E>(erro: E): Resultado<never, E> => ({ ok: false, erro });
