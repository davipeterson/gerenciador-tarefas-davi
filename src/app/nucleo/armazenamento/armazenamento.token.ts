import { InjectionToken } from '@angular/core';
import type { DadosTarefa } from '../modelos/tipos';
import { ArmazenamentoEmMemoria } from './armazenamento';
import type { Armazenamento } from './armazenamento';

/** Por padrão as tarefas ficam em memória. Quem quiser outro destino troca o provider. */
export const ARMAZENAMENTO_TAREFAS = new InjectionToken<Armazenamento<DadosTarefa>>(
  'ARMAZENAMENTO_TAREFAS',
  { providedIn: 'root', factory: () => new ArmazenamentoEmMemoria<DadosTarefa>() },
);
