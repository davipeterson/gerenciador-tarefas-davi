import { Component, inject } from '@angular/core';
import { TemaService } from '../../../nucleo/tema.service';

@Component({
  selector: 'app-botao-tema',
  imports: [],
  templateUrl: './botao-tema.html',
})
export class BotaoTema {
  protected readonly temas = inject(TemaService);
}
