import type { DataISO } from '../modelos/tipos';
import { Prioridade } from '../modelos/tipos';
import { NOMES_DIA_SEMANA, diaDaSemana } from './datas';
import { formatarData } from './tarefas';

export const ROTULO_PRIORIDADE: Record<Prioridade, string> = {
  [Prioridade.Baixa]: 'baixa',
  [Prioridade.Media]: 'média',
  [Prioridade.Alta]: 'alta',
};

/** "2026-12-24" vira "qui 24/12". */
export function rotuloDoDia(data: DataISO): string {
  return `${NOMES_DIA_SEMANA[diaDaSemana(data)] ?? ''} ${formatarData(data).slice(0, 5)}`;
}
