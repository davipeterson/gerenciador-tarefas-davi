import { Component, EventEmitter, Output, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Prioridade } from '../../../nucleo/modelos/tipos';
import type { NovaTarefa } from '../../../nucleo/modelos/tipos';
import { ROTULO_PRIORIDADE } from '../../../nucleo/utils/rotulos';
import { ehDataISO, normalizarEtiquetas } from '../../../nucleo/utils/tarefas';
import { estimativaValida, tituloValido } from './validadores';

@Component({
  selector: 'app-formulario-tarefa',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-tarefa.html',
})
export class FormularioTarefa {
  private readonly fb = inject(NonNullableFormBuilder);

  @Output() criar = new EventEmitter<NovaTarefa>();

  protected readonly form = this.fb.group({
    titulo: ['', tituloValido],
    prioridade: [Prioridade.Media],
    prazo: [''],
    etiquetas: [''],
    estimativa: [null as number | null, estimativaValida],
  });

  protected readonly prioridades = [Prioridade.Alta, Prioridade.Media, Prioridade.Baixa].map(
    (valor) => ({ valor, rotulo: ROTULO_PRIORIDADE[valor] }),
  );

  protected erro(campo: 'titulo' | 'estimativa'): string | null {
    const controle = this.form.controls[campo];
    return controle.touched ? (controle.getError('mensagem') as string | null) : null;
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { titulo, prioridade, prazo, etiquetas, estimativa } = this.form.getRawValue();
    this.criar.emit({
      titulo,
      prioridade,
      prazo: ehDataISO(prazo) ? prazo : null,
      etiquetas: normalizarEtiquetas(etiquetas),
      estimativaMin: estimativa,
    });
    this.form.reset({ prioridade });
  }
}
