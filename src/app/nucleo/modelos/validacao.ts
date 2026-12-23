import { ehDataISO, ehEstimativa } from '../utils/tarefas';
import { Prioridade, Status } from './tipos';
import type { DadosTarefa } from './tipos';

function ehObjeto(valor: unknown): valor is Partial<Record<keyof DadosTarefa, unknown>> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function ehStatus(valor: unknown): valor is Status {
  return Object.values<unknown>(Status).includes(valor);
}

export function ehPrioridade(valor: unknown): valor is Prioridade {
  return typeof valor === 'number' && Object.values<unknown>(Prioridade).includes(valor);
}

function ehListaDeTexto(valor: unknown): valor is string[] {
  return Array.isArray(valor) && valor.every((item) => typeof item === 'string');
}

/** Type guard: só deixa passar o que tem exatamente a forma de uma tarefa salva. */
export function ehDadosTarefa(valor: unknown): valor is DadosTarefa {
  return (
    ehObjeto(valor) &&
    typeof valor.id === 'string' &&
    typeof valor.titulo === 'string' &&
    typeof valor.criadaEm === 'string' &&
    ehPrioridade(valor.prioridade) &&
    ehStatus(valor.status) &&
    (valor.prazo === null || ehDataISO(valor.prazo)) &&
    ehListaDeTexto(valor.etiquetas) &&
    (valor.estimativaMin === null || ehEstimativa(valor.estimativaMin)) &&
    (valor.dia === undefined || valor.dia === null || ehDataISO(valor.dia))
  );
}
