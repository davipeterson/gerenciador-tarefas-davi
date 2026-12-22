import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { routes } from '../../app.routes';
import { Prioridade } from '../modelos/tipos';
import { TarefasStore } from '../tarefas.store';

describe('guard tarefaExiste', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  async function titulo(url: string): Promise<string> {
    const harness = await RouterTestingHarness.create(url);
    return harness.routeNativeElement?.querySelector('h1')?.textContent ?? '';
  }

  it('abre o detalhe quando a tarefa existe', async () => {
    const resultado = TestBed.inject(TarefasStore).criar({
      titulo: 'Gravar o vídeo',
      prioridade: Prioridade.Alta,
    });
    if (!resultado.ok) throw new Error(resultado.erro);

    expect(await titulo(`/tarefas/${resultado.valor.id}`)).toContain('Gravar o vídeo');
  });

  it('cai na página de erro quando a tarefa não existe', async () => {
    expect(await titulo('/tarefas/nao-existe')).toContain('Página não encontrada');
  });
});
