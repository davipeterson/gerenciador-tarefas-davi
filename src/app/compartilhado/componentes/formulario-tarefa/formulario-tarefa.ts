import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Prioridade } from '../../../nucleo/modelos/tipos';
import type { NovaTarefa } from '../../../nucleo/modelos/tipos';
import { ROTULO_PRIORIDADE } from '../../../nucleo/utils/rotulos';
import {
  ehDataISO,
  normalizarEtiquetas,
  validarEstimativa,
  validarTitulo,
} from '../../../nucleo/utils/tarefas';

@Component({
  selector: 'app-formulario-tarefa',
  imports: [FormsModule],
  templateUrl: './formulario-tarefa.html',
})
export class FormularioTarefa {
  @Output() criar = new EventEmitter<NovaTarefa>();

  protected readonly titulo = signal('');
  protected readonly prioridade = signal(Prioridade.Media);
  protected readonly prazo = signal('');
  protected readonly etiquetas = signal('');
  protected readonly estimativa = signal<number | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly erroEstimativa = signal<string | null>(null);

  protected readonly prioridades = [Prioridade.Alta, Prioridade.Media, Prioridade.Baixa].map(
    (valor) => ({ valor, rotulo: ROTULO_PRIORIDADE[valor] }),
  );

  protected enviar(evento: Event): void {
    evento.preventDefault();

    const titulo = validarTitulo(this.titulo());
    if (!titulo.ok) {
      this.erro.set(titulo.erro);
      return;
    }

    const estimativa = validarEstimativa(this.estimativa());
    if (!estimativa.ok) {
      this.erroEstimativa.set(estimativa.erro);
      return;
    }

    const prazo = this.prazo();
    this.criar.emit({
      titulo: titulo.valor,
      prioridade: this.prioridade(),
      prazo: ehDataISO(prazo) ? prazo : null,
      etiquetas: normalizarEtiquetas(this.etiquetas()),
      estimativaMin: estimativa.valor,
    });
    this.limpar();
  }

  private limpar(): void {
    this.titulo.set('');
    this.prazo.set('');
    this.etiquetas.set('');
    this.estimativa.set(null);
    this.erro.set(null);
    this.erroEstimativa.set(null);
  }
}
