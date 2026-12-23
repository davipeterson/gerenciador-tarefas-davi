import { Injectable, inject } from '@angular/core';
import { CapacidadeStore } from './capacidade.store';
import { FeriadosService } from './feriados.service';
import type { DataISO } from './modelos/tipos';

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private readonly capacidade = inject(CapacidadeStore);
  private readonly feriados = inject(FeriadosService);

  minutosDoDia(data: DataISO): number {
    return this.feriados.nomeDoFeriado(data) === null ? this.capacidade.minutosDoDia(data) : 0;
  }
}
