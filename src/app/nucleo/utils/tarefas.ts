import { falha, sucesso } from '../modelos/tipos';
import type { DataISO, Prioridade, Resultado, SituacaoPrazo, Status } from '../modelos/tipos';

export const TITULO_MIN = 3;
export const TITULO_MAX = 80;
export const ESTIMATIVA_MAX_MIN = 1440;

/** Se um novo caso for adicionado a um union e não for tratado, o código não compila. */
export function garantirExaustivo(valor: never): never {
  throw new Error(`Caso não tratado: ${String(valor)}`);
}

export function validarTitulo(titulo: string): Resultado<string> {
  const limpo = titulo.trim().replace(/\s+/g, ' ');
  if (limpo.length < TITULO_MIN) return falha(`O título precisa de ao menos ${TITULO_MIN} letras.`);
  if (limpo.length > TITULO_MAX) return falha(`O título pode ter no máximo ${TITULO_MAX} letras.`);
  return sucesso(limpo);
}

export function ehEstimativa(valor: unknown): valor is number {
  return (
    typeof valor === 'number' &&
    Number.isInteger(valor) &&
    valor >= 1 &&
    valor <= ESTIMATIVA_MAX_MIN
  );
}

export function validarEstimativa(minutos: number | null): Resultado<number | null> {
  if (minutos === null) return sucesso(null);
  if (!ehEstimativa(minutos)) {
    return falha(
      `A estimativa deve ser um número inteiro de minutos, de 1 a ${ESTIMATIVA_MAX_MIN}.`,
    );
  }
  return sucesso(minutos);
}

export function ehDataISO(valor: unknown): valor is DataISO {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}

export function hojeISO(agora: Date = new Date()): DataISO {
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}` as DataISO;
}

export function formatarData(data: DataISO): string {
  const [ano, mes, dia] = data.split('-');
  return `${dia ?? ''}/${mes ?? ''}/${ano ?? ''}`;
}

export function situacaoDoPrazo(prazo: DataISO | null, hoje: DataISO): SituacaoPrazo {
  if (prazo === null) return 'sem-prazo';
  if (prazo < hoje) return 'atrasada';
  if (prazo === hoje) return 'vence-hoje';
  return 'no-prazo';
}

export function descreverSituacao(situacao: SituacaoPrazo): string {
  switch (situacao) {
    case 'sem-prazo':
      return 'Sem prazo';
    case 'atrasada':
      return 'Atrasada';
    case 'vence-hoje':
      return 'Vence hoje';
    case 'no-prazo':
      return 'No prazo';
    default:
      return garantirExaustivo(situacao);
  }
}

export function filtrarPorStatus<T extends { status: Status }>(
  itens: readonly T[],
  status: Status,
): T[] {
  return itens.filter((item) => item.status === status);
}

export function ordenarPorPrioridade<T extends { prioridade: Prioridade }>(
  itens: readonly T[],
): T[] {
  return [...itens].sort((a, b) => b.prioridade - a.prioridade);
}

export function ordenarPorPrazo<T extends { prazo: DataISO | null }>(itens: readonly T[]): T[] {
  return [...itens].sort((a, b) => {
    if (a.prazo === b.prazo) return 0;
    if (a.prazo === null) return 1;
    if (b.prazo === null) return -1;
    return a.prazo < b.prazo ? -1 : 1;
  });
}

export function normalizarEtiquetas(texto: string): string[] {
  const etiquetas = texto
    .split(/[\s,]+/)
    .map((etiqueta) => etiqueta.replace(/^#/, '').toLowerCase())
    .filter((etiqueta) => etiqueta.length > 0);
  return [...new Set(etiquetas)];
}
