import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Prioridade } from '../../../nucleo/modelos/tipos';
import type { NovaTarefa } from '../../../nucleo/modelos/tipos';
import { FormularioTarefa } from './formulario-tarefa';

async function digitar(campo: HTMLInputElement, valor: string): Promise<void> {
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
  await Promise.resolve();
}

describe('FormularioTarefa', () => {
  async function montar(): Promise<{
    fixture: ComponentFixture<FormularioTarefa>;
    elemento: HTMLElement;
    emitidos: NovaTarefa[];
  }> {
    const fixture = TestBed.createComponent(FormularioTarefa);
    const emitidos: NovaTarefa[] = [];
    fixture.componentInstance.criar.subscribe((nova) => emitidos.push(nova));
    await fixture.whenStable();
    return { fixture, elemento: fixture.nativeElement as HTMLElement, emitidos };
  }

  function campo(elemento: HTMLElement, id: string): HTMLInputElement {
    const encontrado = elemento.querySelector<HTMLInputElement>(`#${id}`);
    if (!encontrado) throw new Error(`Campo ${id} não encontrado`);
    return encontrado;
  }

  it('emite a nova tarefa com título, prazo e etiquetas normalizadas', async () => {
    const { elemento, emitidos } = await montar();

    await digitar(campo(elemento, 'campo-titulo'), 'Entregar semana 5');
    await digitar(campo(elemento, 'campo-prazo'), '2026-12-15');
    await digitar(campo(elemento, 'campo-etiquetas'), '#Asimov, faculdade asimov');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));

    expect(emitidos).toEqual([
      {
        titulo: 'Entregar semana 5',
        prioridade: Prioridade.Media,
        prazo: '2026-12-15',
        etiquetas: ['asimov', 'faculdade'],
        estimativaMin: null,
      },
    ]);
  });

  it('mostra o erro e não emite quando o título é curto demais', async () => {
    const { fixture, elemento, emitidos } = await montar();

    await digitar(campo(elemento, 'campo-titulo'), 'ab');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(emitidos).toHaveLength(0);
    expect(campo(elemento, 'campo-titulo').getAttribute('aria-invalid')).toBe('true');
    expect(elemento.querySelector('#erro-titulo')?.textContent).toContain('ao menos 3 letras');
  });

  it('mostra o erro ao sair do campo, e não antes', async () => {
    const { fixture, elemento } = await montar();
    const titulo = campo(elemento, 'campo-titulo');

    await digitar(titulo, 'ab');
    await fixture.whenStable();
    expect(elemento.querySelector('#erro-titulo')?.textContent.trim()).toBe('');

    titulo.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(elemento.querySelector('#erro-titulo')?.textContent).toContain('ao menos 3 letras');
  });

  it('limpa os campos depois de emitir', async () => {
    const { fixture, elemento } = await montar();

    await digitar(campo(elemento, 'campo-titulo'), 'Estudar rotas');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(campo(elemento, 'campo-titulo').value).toBe('');
    expect(elemento.querySelector('#erro-titulo')?.textContent.trim()).toBe('');
  });

  it('emite a estimativa digitada em minutos', async () => {
    const { elemento, emitidos } = await montar();

    await digitar(campo(elemento, 'campo-titulo'), 'Estudar rotas');
    await digitar(campo(elemento, 'campo-estimativa'), '90');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));

    expect(emitidos[0]?.estimativaMin).toBe(90);
  });

  it('não emite com estimativa fora do intervalo e mostra o erro', async () => {
    const { fixture, elemento, emitidos } = await montar();

    await digitar(campo(elemento, 'campo-titulo'), 'Estudar rotas');
    await digitar(campo(elemento, 'campo-estimativa'), '2000');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(emitidos).toHaveLength(0);
    expect(campo(elemento, 'campo-estimativa').getAttribute('aria-invalid')).toBe('true');
    expect(elemento.querySelector('#erro-estimativa')?.textContent.trim()).not.toBe('');
  });
});
