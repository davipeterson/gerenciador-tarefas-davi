import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Prioridade } from '../../nucleo/modelos/tipos';
import { TarefasStore } from '../../nucleo/tarefas.store';
import { adicionarDias } from '../../nucleo/utils/datas';
import { hojeISO } from '../../nucleo/utils/tarefas';
import { PaginaQuadro } from './pagina-quadro';

describe('PaginaQuadro', () => {
  const amanha = adicionarDias(hojeISO(), 1);
  let store: TarefasStore;
  let id: string;
  let fixture: ComponentFixture<PaginaQuadro>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(TarefasStore);
    const resultado = store.criar({
      titulo: 'Gravar o vídeo',
      prioridade: Prioridade.Alta,
      estimativaMin: 90,
    });
    if (!resultado.ok) throw new Error(resultado.erro);
    id = resultado.valor.id;

    fixture = TestBed.createComponent(PaginaQuadro);
    elemento = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('move a tarefa pelo seletor de dia e soma as horas na coluna', async () => {
    const seletor = elemento.querySelector<HTMLSelectElement>(`#dia-${id}`);
    if (!seletor) throw new Error('Seletor não encontrado');
    seletor.value = amanha;
    seletor.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const coluna = elemento.querySelectorAll('app-coluna-dia')[2];
    expect(store.buscar(id)?.dia).toBe(amanha);
    expect(coluna?.textContent).toContain('Gravar o vídeo');
    expect(coluna?.textContent).toContain('1h30 / 6h');
  });

  it('mostra o feriado e avisa que o dia passou do limite', async () => {
    store.mover(id, amanha);
    for (const pedido of TestBed.inject(HttpTestingController).match(() => true)) {
      pedido.flush([{ date: amanha, name: 'Feriado de teste' }]);
    }
    await fixture.whenStable();
    expect(elemento.textContent).toContain('1h30 além do dia');

    store.mover(id, null);
    await fixture.whenStable();
    expect(elemento.textContent).toContain('Feriado de teste');
  });

  it('avisa quando a busca de feriados falha', async () => {
    TestBed.inject(HttpTestingController)
      .match(() => true)[0]
      ?.error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(elemento.textContent).toContain('Não deu para buscar os feriados');
  });
});
