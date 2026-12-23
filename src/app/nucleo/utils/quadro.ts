import type { Tarefa } from '../modelos/tarefa';
import type { DataISO } from '../modelos/tipos';
import { adicionarDias } from './datas';

export const DIAS_NO_QUADRO = 7;

export interface DiaDoQuadro {
  readonly data: DataISO;
  readonly capacidadeMin: number;
  readonly ocupadoMin: number;
  readonly tarefas: readonly Tarefa[];
}

export interface Quadro {
  readonly semDia: readonly Tarefa[];
  readonly dias: readonly DiaDoQuadro[];
}

export type Encaixe = 'cabe' | 'estoura' | 'depois-do-prazo';

function somarMinutos(tarefas: readonly Tarefa[]): number {
  return tarefas.reduce((soma, tarefa) => soma + (tarefa.estimativaMin ?? 0), 0);
}

/** Separa as pendentes por dia. Se o dia planejado já passou, a tarefa volta para "sem dia". */
export function montarQuadro(
  tarefas: readonly Tarefa[],
  hoje: DataISO,
  capacidadeDoDia: (data: DataISO) => number,
): Quadro {
  const pendentes = tarefas.filter((tarefa) => !tarefa.concluida);

  const dias = Array.from({ length: DIAS_NO_QUADRO }, (_, indice): DiaDoQuadro => {
    const data = adicionarDias(hoje, indice);
    const doDia = pendentes.filter((tarefa) => tarefa.dia === data);
    return {
      data,
      capacidadeMin: capacidadeDoDia(data),
      ocupadoMin: somarMinutos(doDia),
      tarefas: doDia,
    };
  });

  return { semDia: pendentes.filter((t) => t.dia === null || t.dia < hoje), dias };
}

export function passaDoPrazo(tarefa: Tarefa, dia: DataISO | null): boolean {
  return dia !== null && tarefa.prazo !== null && dia > tarefa.prazo;
}

/** O que acontece se a tarefa for solta neste dia. O prazo pesa mais do que as horas. */
export function avaliarEncaixe(tarefa: Tarefa, dia: DiaDoQuadro): Encaixe {
  if (passaDoPrazo(tarefa, dia.data)) return 'depois-do-prazo';
  // A própria tarefa não conta duas vezes quando já está no dia.
  const outras = somarMinutos(dia.tarefas.filter((outra) => outra.id !== tarefa.id));
  return outras + (tarefa.estimativaMin ?? 0) > dia.capacidadeMin ? 'estoura' : 'cabe';
}
