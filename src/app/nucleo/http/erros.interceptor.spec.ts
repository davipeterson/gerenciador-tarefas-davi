import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { errosInterceptor } from './erros.interceptor';

describe('errosInterceptor', () => {
  let http: HttpClient;
  let servidor: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errosInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
  });

  it('tenta mais uma vez e entrega a resposta se a segunda der certo', () => {
    let resposta: unknown;
    http.get('/dados').subscribe((dados) => (resposta = dados));

    servidor.expectOne('/dados').flush('', { status: 503, statusText: 'Fora do ar' });
    servidor.expectOne('/dados').flush({ ok: true });

    expect(resposta).toEqual({ ok: true });
  });

  it('troca o erro técnico por uma mensagem legível depois de duas falhas', () => {
    let mensagem = '';
    http.get('/dados').subscribe({ error: (erro: Error) => (mensagem = erro.message) });

    servidor.expectOne('/dados').error(new ProgressEvent('error'));
    servidor.expectOne('/dados').error(new ProgressEvent('error'));

    expect(mensagem).toBe('Sem conexão com o servidor.');
  });
});
