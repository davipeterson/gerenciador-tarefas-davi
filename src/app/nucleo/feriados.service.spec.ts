import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AgendaService } from './agenda.service';
import { FeriadosService, URL_FERIADOS } from './feriados.service';

describe('FeriadosService', () => {
  let feriados: FeriadosService;
  let servidor: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 28), toFake: ['Date'] });
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    feriados = TestBed.inject(FeriadosService);
    servidor = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('busca os dois anos na virada e zera as horas do feriado', () => {
    feriados.carregar();
    expect(feriados.estado().tipo).toBe('carregando');

    servidor.expectOne(`${URL_FERIADOS}/2026`).flush([{ date: '2026-12-25', name: 'Natal' }]);
    servidor
      .expectOne(`${URL_FERIADOS}/2027`)
      .flush([{ date: '2027-01-01', name: 'Confraternização mundial' }]);

    const agenda = TestBed.inject(AgendaService);
    expect(feriados.estado().tipo).toBe('pronto');
    expect(feriados.nomeDoFeriado('2027-01-01')).toBe('Confraternização mundial');
    expect(agenda.minutosDoDia('2027-01-01')).toBe(0);
    expect(agenda.minutosDoDia('2027-01-02')).toBe(360);
  });

  it('não pede de novo depois que os feriados chegaram', () => {
    feriados.carregar();
    servidor
      .match(() => true)
      .forEach((pedido) => {
        pedido.flush([]);
      });

    feriados.carregar();

    servidor.expectNone(() => true);
  });

  it('guarda o erro, mantém as horas normais e permite tentar de novo', () => {
    feriados.carregar();
    servidor.expectOne(`${URL_FERIADOS}/2026`).error(new ProgressEvent('error'));

    expect(feriados.estado().tipo).toBe('erro');
    expect(TestBed.inject(AgendaService).minutosDoDia('2027-01-01')).toBe(360);

    feriados.carregar();
    expect(feriados.estado().tipo).toBe('carregando');
  });
});
