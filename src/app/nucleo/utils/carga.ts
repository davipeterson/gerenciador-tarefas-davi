import type { Tarefa } from '../modelos/tarefa';
import type { DataISO } from '../modelos/tipos';
import { adicionarDias } from './datas';

export const HORIZONTE_DIAS = 60;

export interface ItemDoDia {
  readonly id: string;
  readonly titulo: string;
  readonly minutos: number;
}

export interface AlocacaoDia {
  readonly data: DataISO;
  readonly capacidadeMin: number;
  readonly alocadoMin: number;
  readonly itens: readonly ItemDoDia[];
}

export interface ResultadoTarefa {
  readonly id: string;
  readonly titulo: string;
  readonly prazo: DataISO | null;
  readonly estimativaMin: number;
  /** Último dia em que a tarefa recebe tempo, ou null se nem no horizonte ela coube. */
  readonly terminaEm: DataISO | null;
  readonly cabe: boolean;
  /** Minutos que só aparecem depois do prazo. */
  readonly faltamMin: number;
}

export interface Plano {
  readonly dias: readonly AlocacaoDia[];
  readonly tarefas: readonly ResultadoTarefa[];
  readonly semEstimativa: readonly Tarefa[];
  readonly cabe: boolean;
}

interface DiaEmMontagem {
  readonly data: DataISO;
  readonly capacidadeMin: number;
  restanteMin: number;
  readonly itens: ItemDoDia[];
}

/** Prazo mais próximo primeiro, sem prazo por último; a prioridade e a data de criação desempatam. */
function porPrazo(a: Tarefa, b: Tarefa): number {
  if (a.prazo !== b.prazo) {
    if (a.prazo === null) return 1;
    if (b.prazo === null) return -1;
    return a.prazo < b.prazo ? -1 : 1;
  }
  return b.prioridade - a.prioridade || a.criadaEm.localeCompare(b.criadaEm);
}

/**
 * Distribui as tarefas pendentes com estimativa pelos dias, começando em "hoje", na ordem do
 * prazo (earliest deadline first). Cada tarefa pode ser dividida entre dias.
 * Com essa ordem, uma tarefa passa do prazo só se for impossível cumprir todos os prazos:
 * o plano responde se a semana cabe.
 */
export function planejar(
  tarefas: readonly Tarefa[],
  hoje: DataISO,
  capacidadeDoDia: (data: DataISO) => number,
  horizonteDias = HORIZONTE_DIAS,
): Plano {
  const pendentes = tarefas.filter((tarefa) => !tarefa.concluida);
  const comEstimativa = pendentes.filter((tarefa) => tarefa.estimativaMin !== null);
  const semEstimativa = pendentes.filter((tarefa) => tarefa.estimativaMin === null);

  const dias: DiaEmMontagem[] = Array.from({ length: horizonteDias }, (_, indice) => {
    const data = adicionarDias(hoje, indice);
    const capacidadeMin = Math.max(0, capacidadeDoDia(data));
    return { data, capacidadeMin, restanteMin: capacidadeMin, itens: [] };
  });

  const resultados = [...comEstimativa].sort(porPrazo).map((tarefa): ResultadoTarefa => {
    const estimativaMin = tarefa.estimativaMin ?? 0;
    let faltaMin = estimativaMin;
    let faltamMin = 0;
    let terminaEm: DataISO | null = null;

    for (const dia of dias) {
      if (faltaMin === 0) break;
      const minutos = Math.min(faltaMin, dia.restanteMin);
      if (minutos === 0) continue;

      dia.restanteMin -= minutos;
      dia.itens.push({ id: tarefa.id, titulo: tarefa.titulo, minutos });
      faltaMin -= minutos;
      terminaEm = dia.data;
      if (tarefa.prazo !== null && dia.data > tarefa.prazo) faltamMin += minutos;
    }

    faltamMin += faltaMin;
    return {
      id: tarefa.id,
      titulo: tarefa.titulo,
      prazo: tarefa.prazo,
      estimativaMin,
      terminaEm,
      cabe: faltamMin === 0,
      faltamMin,
    };
  });

  return {
    dias: dias.map((dia) => ({
      data: dia.data,
      capacidadeMin: dia.capacidadeMin,
      alocadoMin: dia.capacidadeMin - dia.restanteMin,
      itens: dia.itens,
    })),
    tarefas: resultados,
    semEstimativa,
    cabe: resultados.every((resultado) => resultado.cabe),
  };
}
