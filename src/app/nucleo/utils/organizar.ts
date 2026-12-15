import { Status } from '../modelos/tipos';
import type { Tarefa } from '../modelos/tarefa';
import { criarFiltro } from './filtros';
import type { Filtros } from './filtros';
import { filtrarPorStatus, ordenarPorPrazo, ordenarPorPrioridade } from './tarefas';

/**
 * Pendentes primeiro. Dentro de cada grupo, o prazo mais próximo vem antes e a maior
 * prioridade desempata (o sort é estável, então a última ordenação é o critério principal).
 */
export function organizar(tarefas: readonly Tarefa[], filtros: Filtros): Tarefa[] {
  const ordenadas = ordenarPorPrazo(ordenarPorPrioridade(tarefas.filter(criarFiltro(filtros))));
  return [
    ...filtrarPorStatus(ordenadas, Status.Pendente),
    ...filtrarPorStatus(ordenadas, Status.Concluida),
  ];
}
