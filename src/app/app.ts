import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <main>
      <h1>Gerenciador de Tarefas</h1>
      <p>Capacitação de Desktop da Asimov Jr. 2026.2</p>
    </main>
    <router-outlet />
  `,
  host: { class: 'block min-h-dvh' },
})
export class App {}
