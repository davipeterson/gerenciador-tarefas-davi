import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prioridade, Status } from '../../nucleo/modelos/tipos';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { PaginaDetalhe } from './pagina-detalhe';

describe('PaginaDetalhe', () => {
  let store: TarefasStore;
  let id: string;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    store = TestBed.inject(TarefasStore);
    const resultado = store.criar({
      titulo: 'Gravar o vídeo',
      prioridade: Prioridade.Alta,
      prazo: '2026-12-15',
      etiquetas: ['asimov'],
      estimativaMin: 45,
    });
    if (!resultado.ok) throw new Error(resultado.erro);
    id = resultado.valor.id;
  });

  async function abrir(
    idDaRota: string,
  ): Promise<{ elemento: HTMLElement; esperar: () => Promise<void> }> {
    const fixture = TestBed.createComponent(PaginaDetalhe);
    fixture.componentRef.setInput('id', idDaRota);
    await fixture.whenStable();
    return { elemento: fixture.nativeElement as HTMLElement, esperar: () => fixture.whenStable() };
  }

  it('mostra os dados da tarefa do parâmetro :id', async () => {
    const { elemento } = await abrir(id);

    expect(elemento.querySelector('h1')?.textContent).toContain('Gravar o vídeo');
    expect(elemento.textContent).toContain('15/12/2026');
    expect(elemento.textContent).toContain('#asimov');
    expect(elemento.textContent).toContain('45min');
  });

  it('conclui a tarefa pelo botão', async () => {
    const { elemento, esperar } = await abrir(id);

    elemento.querySelector<HTMLButtonElement>('button')?.click();
    await esperar();

    expect(store.buscar(id)?.status).toBe(Status.Concluida);
    expect(elemento.textContent).toContain('reabrir tarefa');
  });

  it('remove a tarefa e volta para a lista', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { elemento } = await abrir(id);

    elemento.querySelectorAll('button')[1]?.click();

    expect(store.buscar(id)).toBeUndefined();
    expect(navegar).toHaveBeenCalledWith(['/tarefas']);
  });

  it('avisa quando o id não existe', async () => {
    const { elemento } = await abrir('nao-existe');

    expect(elemento.querySelector('h1')?.textContent).toContain('Tarefa não encontrada');
  });
});
