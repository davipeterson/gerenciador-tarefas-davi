import { Injectable, computed, signal } from '@angular/core';
import type { DataISO } from './modelos/tipos';
import { diaDaSemana } from './utils/datas';

export const CAPACIDADE_PADRAO_H = 6;
export const CAPACIDADE_MAX_H = 24;

const CHAVE = 'capacidade';

function limitar(horas: number): number {
  if (!Number.isFinite(horas)) return 0;
  return Math.min(CAPACIDADE_MAX_H, Math.max(0, Math.round(horas * 4) / 4));
}

function lerSalvo(): number[] {
  const padrao = Array.from({ length: 7 }, () => CAPACIDADE_PADRAO_H);
  try {
    const bruto: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
    const valido =
      Array.isArray(bruto) &&
      bruto.length === 7 &&
      bruto.every((h) => typeof h === 'number' && Number.isFinite(h));
    return valido ? (bruto as number[]).map(limitar) : padrao;
  } catch {
    return padrao;
  }
}

/** Quantas horas por dia da semana o usuário consegue dedicar às tarefas (índice 0 = domingo). */
@Injectable({ providedIn: 'root' })
export class CapacidadeStore {
  private readonly _horasPorDia = signal<readonly number[]>(lerSalvo());
  readonly horasPorDia = this._horasPorDia.asReadonly();
  readonly totalSemanaH = computed(() => this._horasPorDia().reduce((soma, h) => soma + h, 0));

  definir(diaDaSemanaIdx: number, horas: number): void {
    if (!Number.isInteger(diaDaSemanaIdx) || diaDaSemanaIdx < 0 || diaDaSemanaIdx > 6) return;
    const novas = this._horasPorDia().map((atual, i) =>
      i === diaDaSemanaIdx ? limitar(horas) : atual,
    );
    this._horasPorDia.set(novas);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(novas));
    } catch {
      // Sem localStorage, a capacidade vale só até recarregar.
    }
  }

  minutosDoDia(data: DataISO): number {
    return Math.round((this._horasPorDia()[diaDaSemana(data)] ?? 0) * 60);
  }
}
