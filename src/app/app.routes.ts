import { Routes } from '@angular/router';
import { PaginaDetalhe } from './paginas/detalhe/pagina-detalhe';
import { PaginaLista } from './paginas/lista/pagina-lista';
import { PaginaSemana } from './paginas/semana/pagina-semana';
import { PaginaNaoEncontrada } from './paginas/nao-encontrada/pagina-nao-encontrada';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tarefas' },
  { path: 'tarefas', component: PaginaLista, title: 'Tarefas | Gerenciador' },
  { path: 'tarefas/:id', component: PaginaDetalhe, title: 'Detalhe da tarefa | Gerenciador' },
  { path: 'semana', component: PaginaSemana, title: 'A semana cabe? | Gerenciador' },
  { path: '**', component: PaginaNaoEncontrada, title: 'Página não encontrada | Gerenciador' },
];
