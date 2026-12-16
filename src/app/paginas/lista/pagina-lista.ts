import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FiltroStatus } from '../../compartilhado/componentes/filtro-status/filtro-status';
import { FormularioTarefa } from '../../compartilhado/componentes/formulario-tarefa/formulario-tarefa';
import { ItemTarefa } from '../../compartilhado/componentes/item-tarefa/item-tarefa';
import type { NovaTarefa } from '../../nucleo/modelos/tipos';
import { TarefasStore } from '../../nucleo/tarefas.store';
import type { FiltroStatus as ValorFiltro } from '../../nucleo/utils/filtros';
import { organizar } from '../../nucleo/utils/organizar';

@Component({
  selector: 'app-pagina-lista',
  imports: [FormsModule, FormularioTarefa, FiltroStatus, ItemTarefa],
  templateUrl: './pagina-lista.html',
  host: { '(document:keydown)': 'aoTeclar($event)' },
})
export class PaginaLista {
  protected readonly store = inject(TarefasStore);

  protected readonly filtroStatus = signal<ValorFiltro>('todas');
  protected readonly etiqueta = signal<string | null>(null);
  protected readonly busca = signal('');

  protected readonly visiveis = computed(() =>
    organizar(this.store.tarefas(), {
      status: this.filtroStatus(),
      etiqueta: this.etiqueta(),
      busca: this.busca(),
    }),
  );

  protected criar(nova: NovaTarefa): void {
    this.store.criar(nova);
  }

  protected alternarEtiqueta(etiqueta: string): void {
    this.etiqueta.update((atual) => (atual === etiqueta ? null : etiqueta));
  }

  /** Ctrl+Z desfaz e Ctrl+Shift+Z refaz, mas não dentro de um campo, onde o desfazer é do texto. */
  protected aoTeclar(evento: KeyboardEvent): void {
    const alvo = evento.target;
    const emCampo =
      alvo instanceof HTMLInputElement ||
      alvo instanceof HTMLTextAreaElement ||
      alvo instanceof HTMLSelectElement;
    if (emCampo || !(evento.ctrlKey || evento.metaKey) || evento.key.toLowerCase() !== 'z') return;

    evento.preventDefault();
    if (evento.shiftKey) this.store.refazer();
    else this.store.desfazer();
  }
}
