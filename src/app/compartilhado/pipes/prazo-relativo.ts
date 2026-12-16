import { Pipe, PipeTransform } from '@angular/core';
import type { DataISO } from '../../nucleo/modelos/tipos';
import { diasEntre } from '../../nucleo/utils/datas';
import { hojeISO } from '../../nucleo/utils/tarefas';

/** Mostra o prazo em relação a hoje: "vence em 3 dias", "atrasada há 1 dia". */
@Pipe({ name: 'prazoRelativo' })
export class PrazoRelativoPipe implements PipeTransform {
  transform(prazo: DataISO | null, hoje: DataISO = hojeISO()): string {
    if (prazo === null) return 'sem prazo';

    const dias = diasEntre(hoje, prazo);
    if (dias === 0) return 'vence hoje';
    if (dias === 1) return 'vence amanhã';
    if (dias > 1) return `vence em ${dias} dias`;
    return dias === -1 ? 'atrasada há 1 dia' : `atrasada há ${-dias} dias`;
  }
}
