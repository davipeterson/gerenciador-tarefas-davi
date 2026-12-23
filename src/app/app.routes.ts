import { Routes } from '@angular/router';
import { tarefaExiste } from './nucleo/guards/tarefa-existe.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tarefas' },
  {
    path: 'tarefas',
    loadComponent: () => import('./paginas/lista/pagina-lista').then((m) => m.PaginaLista),
    title: 'Tarefas | Gerenciador',
  },
  {
    path: 'tarefas/:id',
    canMatch: [tarefaExiste],
    loadComponent: () => import('./paginas/detalhe/pagina-detalhe').then((m) => m.PaginaDetalhe),
    title: 'Detalhe da tarefa | Gerenciador',
  },
  {
    path: 'quadro',
    loadComponent: () => import('./paginas/quadro/pagina-quadro').then((m) => m.PaginaQuadro),
    title: 'Quadro da semana | Gerenciador',
  },
  {
    path: 'semana',
    loadComponent: () => import('./paginas/semana/pagina-semana').then((m) => m.PaginaSemana),
    title: 'A semana cabe? | Gerenciador',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./paginas/nao-encontrada/pagina-nao-encontrada').then((m) => m.PaginaNaoEncontrada),
    title: 'Página não encontrada | Gerenciador',
  },
];
