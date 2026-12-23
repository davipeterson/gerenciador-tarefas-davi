import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { EstadoFeriados } from '../../../nucleo/feriados.service';

@Component({
  selector: 'app-aviso-feriados',
  templateUrl: './aviso-feriados.html',
  host: { class: 'flex min-h-9 flex-wrap items-center gap-4 font-mono text-detalhe texto-suave' },
})
export class AvisoFeriados {
  @Input({ required: true }) estado!: EstadoFeriados;
  @Output() tentarDeNovo = new EventEmitter<void>();
}
