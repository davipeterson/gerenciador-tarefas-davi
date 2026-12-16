import { DatePipe } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeloPrazo } from '../../compartilhado/componentes/selo-prazo/selo-prazo';
import { DuracaoPipe } from '../../compartilhado/pipes/duracao';
import type { Tarefa } from '../../nucleo/modelos/tarefa';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { ROTULO_PRIORIDADE } from '../../nucleo/utils/rotulos';
import { formatarData } from '../../nucleo/utils/tarefas';

@Component({
  selector: 'app-pagina-detalhe',
  imports: [DatePipe, DuracaoPipe, RouterLink, SeloPrazo],
  templateUrl: './pagina-detalhe.html',
})
export class PaginaDetalhe {
  private readonly store = inject(TarefasStore);
  private readonly router = inject(Router);

  /** Vem do parâmetro :id da rota (withComponentInputBinding). */
  @Input() id = '';

  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
  protected readonly formatarData = formatarData;

  protected get tarefa(): Tarefa | undefined {
    return this.store.buscar(this.id);
  }

  protected alternar(): void {
    this.store.alternarStatus(this.id);
  }

  protected async remover(): Promise<void> {
    this.store.remover(this.id);
    await this.router.navigate(['/tarefas']);
  }
}
