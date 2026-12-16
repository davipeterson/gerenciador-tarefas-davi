import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Status } from '../../../nucleo/modelos/tipos';
import type { FiltroStatus as ValorFiltro } from '../../../nucleo/utils/filtros';
import { FiltroStatus } from './filtro-status';

describe('FiltroStatus', () => {
  async function montar(valor: ValorFiltro): Promise<{
    botoes: HTMLButtonElement[];
    emitidos: ValorFiltro[];
  }> {
    const fixture = TestBed.createComponent(FiltroStatus);
    fixture.componentRef.setInput('valor', valor);
    fixture.componentRef.setInput('contagem', { todas: 5, pendente: 3, concluida: 2 });
    const emitidos: ValorFiltro[] = [];
    fixture.componentInstance.valorChange.subscribe((novo) => emitidos.push(novo));
    await fixture.whenStable();
    const botoes = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    return { botoes, emitidos };
  }

  it('marca só a opção ativa com aria-pressed', async () => {
    const { botoes } = await montar(Status.Pendente);

    expect(botoes.map((botao) => botao.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('mostra a contagem de cada opção', async () => {
    const { botoes } = await montar('todas');

    expect(botoes[0]?.textContent).toContain('5');
    expect(botoes[1]?.textContent).toContain('3');
    expect(botoes[2]?.textContent).toContain('2');
  });

  it('emite o valor escolhido para o two-way binding', async () => {
    const { botoes, emitidos } = await montar('todas');

    botoes[2]?.click();

    expect(emitidos).toEqual([Status.Concluida]);
  });
});
