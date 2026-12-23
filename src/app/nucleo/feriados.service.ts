import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import type { DataISO } from './modelos/tipos';
import { adicionarDias } from './utils/datas';
import { hojeISO } from './utils/tarefas';

export const URL_FERIADOS = 'https://brasilapi.com.br/api/feriados/v1';

interface FeriadoApi {
  readonly date: DataISO;
  readonly name: string;
}

export type EstadoFeriados =
  | { readonly tipo: 'inicial' | 'carregando' | 'pronto' }
  | { readonly tipo: 'erro'; readonly mensagem: string };

@Injectable({ providedIn: 'root' })
export class FeriadosService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly nomes = signal<ReadonlyMap<DataISO, string>>(new Map());
  private readonly _estado = signal<EstadoFeriados>({ tipo: 'inicial' });

  readonly estado = this._estado.asReadonly();

  carregar(): void {
    const { tipo } = this._estado();
    if (tipo === 'carregando' || tipo === 'pronto') return;
    this._estado.set({ tipo: 'carregando' });

    const hoje = hojeISO();
    // No fim de dezembro a semana passa para o ano seguinte, e a API responde um ano por vez.
    const anos = new Set([hoje.slice(0, 4), adicionarDias(hoje, 7).slice(0, 4)]);

    forkJoin([...anos].map((ano) => this.http.get<FeriadoApi[]>(`${URL_FERIADOS}/${ano}`)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (respostas) => {
          this.nomes.set(new Map(respostas.flat().map(({ date, name }) => [date, name])));
          this._estado.set({ tipo: 'pronto' });
        },
        error: (erro: Error) => {
          this._estado.set({ tipo: 'erro', mensagem: erro.message });
        },
      });
  }

  nomeDoFeriado(data: DataISO): string | null {
    return this.nomes().get(data) ?? null;
  }
}
