import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Tarefa } from '../../../nucleo/modelos/tarefa';
import type { DataISO } from '../../../nucleo/modelos/tipos';
import type { DiaDoQuadro, Encaixe } from '../../../nucleo/utils/quadro';
import { DuracaoPipe } from '../../pipes/duracao';
import { BarraCarga } from '../barra-carga/barra-carga';
import { CartaoTarefa } from '../cartao-tarefa/cartao-tarefa';
import type { OpcaoDeDia } from '../cartao-tarefa/cartao-tarefa';

export interface Movimento {
  readonly id: string;
  readonly para: DataISO | null;
}

@Component({
  selector: 'app-coluna-dia',
  imports: [BarraCarga, CartaoTarefa, CdkDrag, CdkDropList, DuracaoPipe],
  templateUrl: './coluna-dia.html',
  host: { class: 'flex flex-col' },
})
export class ColunaDia {
  @Input({ required: true }) titulo!: string;
  @Input({ required: true }) tarefas!: readonly Tarefa[];
  @Input({ required: true }) opcoes!: readonly OpcaoDeDia[];
  /** Sem dia, a coluna é a das tarefas ainda não planejadas. */
  @Input() dia: DiaDoQuadro | null = null;
  @Input() feriado: string | null = null;
  @Input() encaixe: Encaixe | null = null;
  @Output() mover = new EventEmitter<Movimento>();
  @Output() arrastar = new EventEmitter<Tarefa | null>();

  /** No toque, espera um pouco para não confundir rolar a página com arrastar. */
  protected readonly esperaParaArrastar = { touch: 250, mouse: 0 };

  protected soltar(evento: CdkDragDrop<unknown, unknown, Tarefa>): void {
    this.mover.emit({ id: evento.item.data.id, para: this.dia?.data ?? null });
  }
}
