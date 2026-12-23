import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Tarefa } from '../../../nucleo/modelos/tarefa';
import type { DataISO } from '../../../nucleo/modelos/tipos';
import { passaDoPrazo } from '../../../nucleo/utils/quadro';
import { DuracaoPipe } from '../../pipes/duracao';
import { SeloPrazo } from '../selo-prazo/selo-prazo';

export interface OpcaoDeDia {
  readonly valor: DataISO;
  readonly rotulo: string;
}

@Component({
  selector: 'app-cartao-tarefa',
  imports: [DuracaoPipe, RouterLink, SeloPrazo],
  templateUrl: './cartao-tarefa.html',
  host: { class: 'block border borda-linha superficie-elevada p-3' },
})
export class CartaoTarefa {
  @Input({ required: true }) tarefa!: Tarefa;
  @Input({ required: true }) opcoes!: readonly OpcaoDeDia[];
  @Input({ required: true }) dia!: DataISO | null;
  @Output() mover = new EventEmitter<DataISO | null>();

  protected readonly passaDoPrazo = passaDoPrazo;

  protected escolher(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.mover.emit(this.opcoes.find((opcao) => opcao.valor === valor)?.valor ?? null);
  }
}
