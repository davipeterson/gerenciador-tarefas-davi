import type { DataISO } from '../modelos/tipos';

const MS_POR_DIA = 86_400_000;

/** Dias de calendário entre duas datas. Negativo quando "ate" vem antes de "de". */
export function diasEntre(de: DataISO, ate: DataISO): number {
  const inicio = Date.parse(`${de}T00:00:00Z`);
  const fim = Date.parse(`${ate}T00:00:00Z`);
  return Math.round((fim - inicio) / MS_POR_DIA);
}
