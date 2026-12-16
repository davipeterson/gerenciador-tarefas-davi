import type { DataISO } from '../modelos/tipos';

const MS_POR_DIA = 86_400_000;

/** Dias de calendário entre duas datas. Negativo quando "ate" vem antes de "de". */
export function diasEntre(de: DataISO, ate: DataISO): number {
  const inicio = Date.parse(`${de}T00:00:00Z`);
  const fim = Date.parse(`${ate}T00:00:00Z`);
  return Math.round((fim - inicio) / MS_POR_DIA);
}

export function adicionarDias(data: DataISO, dias: number): DataISO {
  const novo = new Date(Date.parse(`${data}T00:00:00Z`) + dias * MS_POR_DIA);
  return novo.toISOString().slice(0, 10) as DataISO;
}

/** 0 é domingo e 6 é sábado, como no Date.getDay(). */
export function diaDaSemana(data: DataISO): number {
  return new Date(`${data}T00:00:00Z`).getUTCDay();
}

export const NOMES_DIA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const;
