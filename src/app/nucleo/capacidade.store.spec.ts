import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CapacidadeStore } from './capacidade.store';

function criar(): CapacidadeStore {
  TestBed.resetTestingModule();
  return TestBed.inject(CapacidadeStore);
}

describe('CapacidadeStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('começa com 6 h em todos os dias', () => {
    const store = criar();
    expect(store.horasPorDia()).toEqual([6, 6, 6, 6, 6, 6, 6]);
    expect(store.minutosDoDia('2026-12-15')).toBe(360);
  });

  it('muda só o dia pedido e converte para minutos pelo dia da semana', () => {
    const store = criar();
    store.definir(2, 1.5);
    expect(store.minutosDoDia('2026-12-15')).toBe(90);
    expect(store.minutosDoDia('2026-12-16')).toBe(360);
  });

  it('limita entre 0 e 24 h e ignora valores inválidos', () => {
    const store = criar();
    store.definir(0, 30);
    store.definir(1, -3);
    store.definir(2, Number.NaN);
    store.definir(9, 5);
    expect(store.horasPorDia()).toEqual([24, 0, 0, 6, 6, 6, 6]);
  });

  it('guarda no localStorage e lê de volta', () => {
    criar().definir(3, 2);
    expect(criar().horasPorDia()[3]).toBe(2);
  });

  it('ignora dado salvo com formato errado', () => {
    for (const ruim of ['{quebrado', '[1,2]', '["a",1,1,1,1,1,1]', '"texto"']) {
      localStorage.setItem('capacidade', ruim);
      expect(criar().horasPorDia()).toEqual([6, 6, 6, 6, 6, 6, 6]);
    }
  });
});
