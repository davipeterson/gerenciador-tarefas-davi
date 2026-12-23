import { inject } from '@angular/core';
import type { CanMatchFn } from '@angular/router';
import { TarefasStore } from '../tarefas.store';

/**
 * Com canMatch, um id que não existe faz o roteador ignorar /tarefas/:id e seguir até a rota **.
 * O endereço continua o mesmo e o código da página de detalhe nem é baixado.
 */
export const tarefaExiste: CanMatchFn = (_rota, segmentos) => {
  const id = segmentos[1]?.path ?? '';
  return inject(TarefasStore).buscar(id) !== undefined;
};
