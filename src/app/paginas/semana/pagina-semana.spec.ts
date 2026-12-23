import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Prioridade } from '../../nucleo/modelos/tipos';
import type { NovaTarefa } from '../../nucleo/modelos/tipos';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { adicionarDias } from '../../nucleo/utils/datas';
import { hojeISO } from '../../nucleo/utils/tarefas';
import { PaginaSemana } from './pagina-semana';

describe('PaginaSemana', () => {
  let store: TarefasStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(TarefasStore);
  });

  function criar(dados: Partial<NovaTarefa> & { titulo: string }): void {
    const resultado = store.criar({ prioridade: Prioridade.Media, ...dados });
    if (!resultado.ok) throw new Error(resultado.erro);
  }

  async function abrir(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(PaginaSemana);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function aviso(elemento: HTMLElement): string {
    return elemento.querySelector('[role=status]')?.textContent.replace(/\s+/g, ' ').trim() ?? '';
  }

  it('pede estimativas quando não há nenhuma', async () => {
    criar({ titulo: 'Sem estimativa' });

    const elemento = await abrir();

    expect(aviso(elemento)).toContain('Nenhuma tarefa pendente tem estimativa');
    expect(elemento.textContent).toContain('Essas tarefas ficam de fora do cálculo');
  });

  it('diz que cabe e distribui a tarefa nos dias', async () => {
    criar({ titulo: 'Montar o relatório', estimativaMin: 120, prazo: adicionarDias(hojeISO(), 2) });

    const elemento = await abrir();

    expect(aviso(elemento)).toContain('Cabe.');
    expect(elemento.querySelectorAll('ol > li')).toHaveLength(7);
    expect(elemento.querySelector('ol > li')?.textContent).toContain('Montar o relatório');
  });

  it('diz que não cabe e lista quanto falta de cada tarefa', async () => {
    criar({ titulo: 'Projeto grande', estimativaMin: 24 * 60, prazo: hojeISO() });

    const elemento = await abrir();

    expect(aviso(elemento)).toContain('Não cabe.');
    expect(aviso(elemento)).toContain('1 tarefa passa do prazo');
    expect(elemento.textContent).toContain('faltam 18h');
  });

  it('recalcula quando a capacidade do dia muda', async () => {
    criar({ titulo: 'Projeto grande', estimativaMin: 5 * 60, prazo: hojeISO() });
    const fixture = TestBed.createComponent(PaginaSemana);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    expect(aviso(elemento)).toContain('Cabe.');

    for (let dia = 0; dia < 7; dia++) {
      const input = elemento.querySelector<HTMLInputElement>(`#horas-${String(dia)}`);
      if (!input) throw new Error('campo de horas não encontrado');
      input.value = '1';
      input.dispatchEvent(new Event('change'));
    }
    await fixture.whenStable();

    expect(aviso(elemento)).toContain('Não cabe.');
  });

  it('não conta tarefas concluídas', async () => {
    criar({ titulo: 'Já feita', estimativaMin: 24 * 60, prazo: hojeISO() });
    const feita = store.tarefas()[0];
    if (!feita) throw new Error('tarefa não criada');
    store.alternarStatus(feita.id);

    expect(aviso(await abrir())).toContain('Nenhuma tarefa pendente tem estimativa');
  });
});
