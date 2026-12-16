import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Tarefa } from '../../../nucleo/modelos/tarefa';
import { Prioridade } from '../../../nucleo/modelos/tipos';
import { ItemTarefa } from './item-tarefa';

function criarTarefa(): Tarefa {
  const resultado = Tarefa.criar({
    titulo: 'Gravar o vídeo',
    prioridade: Prioridade.Alta,
    etiquetas: ['asimov'],
  });
  if (!resultado.ok) throw new Error(resultado.erro);
  return resultado.valor;
}

describe('ItemTarefa', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function montar(tarefa: Tarefa): Promise<{ elemento: HTMLElement; item: ItemTarefa }> {
    const fixture = TestBed.createComponent(ItemTarefa);
    fixture.componentRef.setInput('tarefa', tarefa);
    await fixture.whenStable();
    return { elemento: fixture.nativeElement as HTMLElement, item: fixture.componentInstance };
  }

  it('mostra título, etiquetas e prioridade', async () => {
    const { elemento } = await montar(criarTarefa());

    expect(elemento.textContent).toContain('Gravar o vídeo');
    expect(elemento.textContent).toContain('#asimov');
    expect(elemento.textContent).toContain('alta');
  });

  it('mostra a estimativa formatada só quando existe', async () => {
    const resultado = Tarefa.criar({
      titulo: 'Gravar o vídeo',
      prioridade: Prioridade.Alta,
      estimativaMin: 90,
    });
    if (!resultado.ok) throw new Error(resultado.erro);

    expect((await montar(resultado.valor)).elemento.textContent).toContain('1h30');
    expect((await montar(criarTarefa())).elemento.textContent).not.toMatch(/\dh|\dmin/);
  });

  it('liga o título à rota de detalhe', async () => {
    const tarefa = criarTarefa();
    const { elemento } = await montar(tarefa);

    expect(elemento.querySelector('a')?.getAttribute('href')).toBe(`/tarefas/${tarefa.id}`);
  });

  it('emite o id ao concluir e ao remover', async () => {
    const tarefa = criarTarefa();
    const { elemento, item } = await montar(tarefa);
    const emitidos: string[] = [];
    item.alternar.subscribe((id) => emitidos.push(`alternar:${id}`));
    item.remover.subscribe((id) => emitidos.push(`remover:${id}`));

    elemento.querySelector('input')?.click();
    elemento.querySelector('button')?.click();

    expect(emitidos).toEqual([`alternar:${tarefa.id}`, `remover:${tarefa.id}`]);
  });

  it('não marca como atrasada uma tarefa concluída', async () => {
    const resultado = Tarefa.criar({
      titulo: 'Tarefa antiga',
      prioridade: Prioridade.Baixa,
      prazo: '2020-01-01',
    });
    if (!resultado.ok) throw new Error(resultado.erro);
    const { elemento } = await montar(resultado.valor.alternarStatus());

    expect(elemento.textContent).toContain('concluída');
    expect(elemento.textContent).not.toContain('atrasada');
  });

  it('descreve a ação no rótulo do checkbox conforme o status', async () => {
    const aberta = await montar(criarTarefa());
    const concluida = await montar(criarTarefa().alternarStatus());

    expect(aberta.elemento.querySelector('input')?.getAttribute('aria-label')).toBe(
      'Concluir Gravar o vídeo',
    );
    expect(concluida.elemento.querySelector('input')?.getAttribute('aria-label')).toBe(
      'Reabrir Gravar o vídeo',
    );
  });
});
