import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  async function iniciar(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra o cabeçalho e a lista na rota /tarefas', async () => {
    const elemento = await iniciar('/tarefas');

    expect(elemento.querySelector('app-cabecalho')).not.toBeNull();
    expect(elemento.querySelector('h1')?.textContent).toContain('Tarefas');
  });

  it('redireciona a raiz para /tarefas', async () => {
    const elemento = await iniciar('/');

    expect(elemento.querySelector('app-pagina-lista')).not.toBeNull();
  });

  it('mostra a página de erro em rota desconhecida', async () => {
    const elemento = await iniciar('/qualquer-coisa');

    expect(elemento.querySelector('h1')?.textContent).toContain('Página não encontrada');
  });

  it('abre o detalhe de uma tarefa inexistente com a mensagem de erro', async () => {
    const elemento = await iniciar('/tarefas/nao-existe');

    expect(elemento.querySelector('h1')?.textContent).toContain('Tarefa não encontrada');
  });
});
