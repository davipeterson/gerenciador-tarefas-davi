import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagina-nao-encontrada',
  imports: [RouterLink],
  template: `
    <div class="mx-auto grid max-w-4xl gap-6 px-pagina py-12">
      <h1 class="titulo-display text-titulo">Página não encontrada</h1>
      <p class="texto-suave">O endereço não leva a nenhuma tela do gerenciador.</p>
      <a class="font-mono" routerLink="/tarefas">ir para a lista de tarefas</a>
    </div>
  `,
})
export class PaginaNaoEncontrada {}
