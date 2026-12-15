import { Component, Input } from '@angular/core';
import type { DataISO, SituacaoPrazo } from '../../../nucleo/modelos/tipos';
import { hojeISO, situacaoDoPrazo } from '../../../nucleo/utils/tarefas';
import { PrazoRelativoPipe } from '../../pipes/prazo-relativo';

@Component({
  selector: 'app-selo-prazo',
  imports: [PrazoRelativoPipe],
  templateUrl: './selo-prazo.html',
})
export class SeloPrazo {
  @Input({ required: true }) prazo!: DataISO | null;
  @Input() hoje: DataISO = hojeISO();

  protected get situacao(): SituacaoPrazo {
    return situacaoDoPrazo(this.prazo, this.hoje);
  }
}
