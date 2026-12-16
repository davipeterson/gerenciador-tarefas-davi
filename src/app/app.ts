import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Cabecalho } from './compartilhado/componentes/cabecalho/cabecalho';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Cabecalho],
  templateUrl: './app.html',
  host: { class: 'block min-h-dvh' },
})
export class App {
  /** Depois de trocar de rota, o foco vai para o conteúdo, para leitores de tela e teclado. */
  protected focarConteudo(): void {
    document.getElementById('conteudo')?.focus({ preventScroll: true });
  }
}
