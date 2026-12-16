import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Tarefa } from '../../../nucleo/modelos/tarefa';
import { ROTULO_PRIORIDADE } from '../../../nucleo/utils/rotulos';
import { DuracaoPipe } from '../../pipes/duracao';
import { SeloPrazo } from '../selo-prazo/selo-prazo';

@Component({
  selector: 'app-item-tarefa',
  imports: [DuracaoPipe, RouterLink, SeloPrazo],
  templateUrl: './item-tarefa.html',
  host: { role: 'listitem', class: 'block border-t borda-linha' },
})
export class ItemTarefa {
  @Input({ required: true }) tarefa!: Tarefa;
  @Output() alternar = new EventEmitter<string>();
  @Output() remover = new EventEmitter<string>();

  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
}
