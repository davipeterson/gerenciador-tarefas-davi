import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Prioridade } from '../../nucleo/modelos/tipos';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { PaginaLista } from './pagina-lista';

describe('PaginaLista', () => {
  let fixture: ComponentFixture<PaginaLista>;
  let store: TarefasStore;
  let elemento: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    store = TestBed.inject(TarefasStore);
    fixture = TestBed.createComponent(PaginaLista);
    elemento = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  function titulos(): string[] {
    return [...elemento.querySelectorAll('app-item-tarefa a')].map((a) => a.textContent.trim());
  }

  it('começa com a mensagem de lista vazia', () => {
    expect(elemento.textContent).toContain('Nenhuma tarefa ainda');
  });

  it('lista as tarefas criadas e atualiza a contagem', async () => {
    store.criar({ titulo: 'Estudar rotas', prioridade: Prioridade.Alta });
    store.criar({ titulo: 'Escrever README', prioridade: Prioridade.Baixa });
    await fixture.whenStable();

    expect(titulos()).toHaveLength(2);
    expect(elemento.textContent).toContain('2 de 2 tarefas');
  });

  it('filtra por status ao clicar no filtro', async () => {
    store.criar({ titulo: 'Tarefa aberta', prioridade: Prioridade.Media });
    const feita = store.criar({ titulo: 'Tarefa feita', prioridade: Prioridade.Media });
    if (feita.ok) store.alternarStatus(feita.valor.id);
    await fixture.whenStable();

    const botoes = [...elemento.querySelectorAll<HTMLButtonElement>('app-filtro-status button')];
    botoes.find((botao) => botao.textContent.includes('concluídas'))?.click();
    await fixture.whenStable();

    expect(titulos()).toEqual(['Tarefa feita']);
  });

  it('desfaz a última ação com Ctrl+Z fora dos campos', async () => {
    store.criar({ titulo: 'Tarefa temporária', prioridade: Prioridade.Media });
    await fixture.whenStable();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
    );
    await fixture.whenStable();

    expect(titulos()).toHaveLength(0);
  });
});
