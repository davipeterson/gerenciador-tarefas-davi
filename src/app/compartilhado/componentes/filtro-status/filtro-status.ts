import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Status } from '../../../nucleo/modelos/tipos';
import type { FiltroStatus as ValorFiltro } from '../../../nucleo/utils/filtros';

interface Opcao {
  readonly valor: ValorFiltro;
  readonly rotulo: string;
}

/** Aceita [(valor)]: o @Output chama-se "valorChange", o nome que o two-way binding espera. */
@Component({
  selector: 'app-filtro-status',
  imports: [],
  templateUrl: './filtro-status.html',
})
export class FiltroStatus {
  @Input({ required: true }) valor!: ValorFiltro;
  @Input() contagem: Readonly<Record<ValorFiltro, number>> = {
    todas: 0,
    [Status.Pendente]: 0,
    [Status.Concluida]: 0,
  };
  @Output() valorChange = new EventEmitter<ValorFiltro>();

  protected readonly opcoes: readonly Opcao[] = [
    { valor: 'todas', rotulo: 'todas' },
    { valor: Status.Pendente, rotulo: 'pendentes' },
    { valor: Status.Concluida, rotulo: 'concluídas' },
  ];
}
