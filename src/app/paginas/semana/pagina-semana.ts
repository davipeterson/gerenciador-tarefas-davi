import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoFeriados } from '../../compartilhado/componentes/aviso-feriados/aviso-feriados';
import { BarraCarga } from '../../compartilhado/componentes/barra-carga/barra-carga';
import { DuracaoPipe } from '../../compartilhado/pipes/duracao';
import { AgendaService } from '../../nucleo/agenda.service';
import { CapacidadeStore } from '../../nucleo/capacidade.store';
import { FeriadosService } from '../../nucleo/feriados.service';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { planejar } from '../../nucleo/utils/carga';
import { NOMES_DIA_SEMANA } from '../../nucleo/utils/datas';
import { rotuloDoDia } from '../../nucleo/utils/rotulos';
import { formatarData, hojeISO } from '../../nucleo/utils/tarefas';

const DIAS_NA_TELA = 7;

@Component({
  selector: 'app-pagina-semana',
  imports: [AvisoFeriados, BarraCarga, DuracaoPipe, RouterLink],
  templateUrl: './pagina-semana.html',
})
export class PaginaSemana {
  protected readonly capacidade = inject(CapacidadeStore);
  protected readonly feriados = inject(FeriadosService);
  private readonly agenda = inject(AgendaService);
  private readonly store = inject(TarefasStore);
  private readonly hoje = hojeISO();

  protected readonly nomesDia = NOMES_DIA_SEMANA;
  protected readonly ordemDias = [1, 2, 3, 4, 5, 6, 0];
  protected readonly formatarData = formatarData;
  protected readonly rotuloDoDia = rotuloDoDia;

  protected readonly plano = computed(() =>
    planejar(this.store.tarefas(), this.hoje, (data) => this.agenda.minutosDoDia(data)),
  );

  protected readonly semana = computed(() => this.plano().dias.slice(0, DIAS_NA_TELA));
  protected readonly naoCabem = computed(() => this.plano().tarefas.filter((t) => !t.cabe));
  protected readonly faltamMin = computed(() =>
    this.naoCabem().reduce((soma, tarefa) => soma + tarefa.faltamMin, 0),
  );

  constructor() {
    this.feriados.carregar();
  }

  protected definirHoras(dia: number, evento: Event): void {
    if (evento.target instanceof HTMLInputElement) {
      this.capacidade.definir(dia, evento.target.valueAsNumber);
    }
  }
}
