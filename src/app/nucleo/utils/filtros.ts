import type { Status } from '../modelos/tipos';

export type Predicado<T> = (item: T) => boolean;

export type FiltroStatus = Status | 'todas';

export interface Filtros {
  status: FiltroStatus;
  etiqueta: string | null;
  busca: string;
}

export const FILTROS_INICIAIS: Filtros = { status: 'todas', etiqueta: null, busca: '' };

interface Filtravel {
  status: Status;
  titulo: string;
  etiquetas: readonly string[];
}

const semAcento = (texto: string): string =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Junta vários filtros em um só: o item precisa passar em todos. */
export function combinar<T>(...predicados: Predicado<T>[]): Predicado<T> {
  return (item) => predicados.every((predicado) => predicado(item));
}

export function porStatus<T extends Pick<Filtravel, 'status'>>(status: FiltroStatus): Predicado<T> {
  return (item) => status === 'todas' || item.status === status;
}

export function porEtiqueta<T extends Pick<Filtravel, 'etiquetas'>>(
  etiqueta: string | null,
): Predicado<T> {
  return (item) => etiqueta === null || item.etiquetas.includes(etiqueta);
}

export function porBusca<T extends Pick<Filtravel, 'titulo'>>(texto: string): Predicado<T> {
  const termo = semAcento(texto.trim());
  return (item) => semAcento(item.titulo).includes(termo);
}

export function criarFiltro<T extends Filtravel>(filtros: Filtros): Predicado<T> {
  return combinar<T>(
    porStatus(filtros.status),
    porEtiqueta(filtros.etiqueta),
    porBusca(filtros.busca),
  );
}

export function listarEtiquetas(itens: readonly Pick<Filtravel, 'etiquetas'>[]): string[] {
  return [...new Set(itens.flatMap((item) => item.etiquetas))].sort();
}
