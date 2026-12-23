import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, Injector, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoFeriados } from '../../compartilhado/componentes/aviso-feriados/aviso-feriados';
import type { OpcaoDeDia } from '../../compartilhado/componentes/cartao-tarefa/cartao-tarefa';
import { ColunaDia } from '../../compartilhado/componentes/coluna-dia/coluna-dia';
import type { Movimento } from '../../compartilhado/componentes/coluna-dia/coluna-dia';
import { AgendaService } from '../../nucleo/agenda.service';
import { FeriadosService } from '../../nucleo/feriados.service';
import type { Tarefa } from '../../nucleo/modelos/tarefa';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { NOMES_DIA_SEMANA, diaDaSemana } from '../../nucleo/utils/datas';
import { avaliarEncaixe, montarQuadro } from '../../nucleo/utils/quadro';
import type { DiaDoQuadro, Encaixe } from '../../nucleo/utils/quadro';
import { formatarData, hojeISO } from '../../nucleo/utils/tarefas';

@Component({
  selector: 'app-pagina-quadro',
  imports: [AvisoFeriados, CdkDropListGroup, ColunaDia, RouterLink],
  templateUrl: './pagina-quadro.html',
})
export class PaginaQuadro {
  protected readonly store = inject(TarefasStore);
  protected readonly feriados = inject(FeriadosService);
  private readonly agenda = inject(AgendaService);
  private readonly injector = inject(Injector);
  private readonly hoje = hojeISO();

  protected readonly arrastada = signal<Tarefa | null>(null);
  protected readonly quadro = computed(() =>
    montarQuadro(this.store.tarefas(), this.hoje, (data) => this.agenda.minutosDoDia(data)),
  );
  protected readonly opcoes = computed<OpcaoDeDia[]>(() =>
    this.quadro().dias.map(({ data }) => ({
      valor: data,
      rotulo: `${NOMES_DIA_SEMANA[diaDaSemana(data)] ?? ''} ${formatarData(data).slice(0, 5)}`,
    })),
  );

  constructor() {
    this.feriados.carregar();
  }

  protected encaixeEm(dia: DiaDoQuadro): Encaixe | null {
    const tarefa = this.arrastada();
    return tarefa === null ? null : avaliarEncaixe(tarefa, dia);
  }

  protected mover({ id, para }: Movimento): void {
    if (!this.store.mover(id, para)) return;
    // O cartão é recriado na outra coluna, então o foco do teclado precisa ir atrás dele.
    afterNextRender(() => document.getElementById(`dia-${id}`)?.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}
