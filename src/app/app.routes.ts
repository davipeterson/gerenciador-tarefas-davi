import { Routes } from '@angular/router';
import { PaginaDetalhe } from './paginas/detalhe/pagina-detalhe';
import { PaginaLista } from './paginas/lista/pagina-lista';
import { PaginaNaoEncontrada } from './paginas/nao-encontrada/pagina-nao-encontrada';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tarefas' },
  { path: 'tarefas', component: PaginaLista, title: 'Tarefas | Gerenciador' },
  { path: 'tarefas/:id', component: PaginaDetalhe, title: 'Detalhe da tarefa | Gerenciador' },
  { path: '**', component: PaginaNaoEncontrada, title: 'Página não encontrada | Gerenciador' },
];
