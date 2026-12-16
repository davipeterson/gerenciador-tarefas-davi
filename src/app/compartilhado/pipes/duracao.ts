import { Pipe, PipeTransform } from '@angular/core';

/** Minutos em texto curto: 45 vira "45min", 60 vira "1h" e 90 vira "1h30". */
@Pipe({ name: 'duracao' })
export class DuracaoPipe implements PipeTransform {
  transform(minutos: number | null): string {
    if (minutos === null) return '—';
    if (minutos < 60) return `${minutos}min`;

    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    return resto === 0 ? `${horas}h` : `${horas}h${String(resto).padStart(2, '0')}`;
  }
}
