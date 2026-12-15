import { Component, Input } from '@angular/core';
import { DuracaoPipe } from '../../pipes/duracao';

@Component({
  selector: 'app-barra-carga',
  imports: [DuracaoPipe],
  templateUrl: './barra-carga.html',
  host: { class: 'block' },
})
export class BarraCarga {
  @Input({ required: true }) alocadoMin!: number;
  @Input({ required: true }) capacidadeMin!: number;

  protected get porcentagem(): number {
    if (this.capacidadeMin <= 0) return 0;
    return Math.min(100, Math.round((this.alocadoMin / this.capacidadeMin) * 100));
  }

  protected get descricao(): string {
    return this.capacidadeMin <= 0
      ? 'dia sem horas disponíveis'
      : `${String(this.porcentagem)}% do dia ocupado`;
  }
}
