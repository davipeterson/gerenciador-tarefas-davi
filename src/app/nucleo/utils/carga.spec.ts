import { describe, expect, it } from 'vitest';
import { Tarefa } from '../modelos/tarefa';
import { Prioridade } from '../modelos/tipos';
import type { DataISO } from '../modelos/tipos';
import { adicionarDias } from './datas';
import { planejar } from './carga';

const HOJE: DataISO = '2026-12-15';

function tarefa(
  titulo: string,
  estimativaMin: number | null,
  prazo: DataISO | null,
  prioridade = Prioridade.Media,
): Tarefa {
  const resultado = Tarefa.criar({ titulo, prioridade, prazo, estimativaMin });
  if (!resultado.ok) throw new Error(resultado.erro);
  return resultado.valor;
}

const sempre = (minutos: number) => (): number => minutos;

describe('planejar', () => {
  it('preenche os dias na ordem do prazo e divide a tarefa que não cabe em um dia', () => {
    const a = tarefa('Relatório', 180, '2026-12-16');
    const b = tarefa('Lista de exercícios', 60, '2026-12-17');

    const plano = planejar([b, a], HOJE, sempre(120));

    expect(plano.dias[0]?.itens).toEqual([{ id: a.id, titulo: 'Relatório', minutos: 120 }]);
    expect(plano.dias[1]?.itens.map((item) => [item.titulo, item.minutos])).toEqual([
      ['Relatório', 60],
      ['Lista de exercícios', 60],
    ]);
    expect(plano.cabe).toBe(true);
    expect(plano.tarefas.map((resultado) => resultado.terminaEm)).toEqual([
      '2026-12-16',
      '2026-12-16',
    ]);
  });

  it('avisa quanto falta quando a tarefa termina depois do prazo', () => {
    const a = tarefa('Entrega', 90, '2026-12-15');

    const plano = planejar([a], HOJE, sempre(60));

    expect(plano.cabe).toBe(false);
    expect(plano.tarefas[0]).toMatchObject({ cabe: false, faltamMin: 30, terminaEm: '2026-12-16' });
  });

  it('nunca cabe uma tarefa cujo prazo já passou', () => {
    const plano = planejar([tarefa('Atrasada', 30, '2026-12-10')], HOJE, sempre(360));

    expect(plano.tarefas[0]).toMatchObject({ cabe: false, faltamMin: 30 });
  });

  it('usa a prioridade para desempatar prazos iguais', () => {
    const baixa = tarefa('Baixa', 60, '2026-12-15', Prioridade.Baixa);
    const alta = tarefa('Alta', 60, '2026-12-15', Prioridade.Alta);

    const plano = planejar([baixa, alta], HOJE, sempre(60));

    expect(plano.dias[0]?.itens[0]?.titulo).toBe('Alta');
    expect(plano.tarefas.find((resultado) => resultado.id === baixa.id)?.cabe).toBe(false);
  });

  it('deixa de fora as concluídas e lista as que não têm estimativa', () => {
    const concluida = tarefa('Já feita', 60, '2026-12-15').alternarStatus();
    const semEstimativa = tarefa('Sem estimativa', null, '2026-12-16');

    const plano = planejar([concluida, semEstimativa], HOJE, sempre(360));

    expect(plano.tarefas).toHaveLength(0);
    expect(plano.semEstimativa).toEqual([semEstimativa]);
    expect(plano.cabe).toBe(true);
  });

  it('pula os dias sem capacidade', () => {
    const a = tarefa('Fim de semana livre', 60, null);
    const semCapacidade = (data: DataISO): number => (data === HOJE ? 0 : 60);

    const plano = planejar([a], HOJE, semCapacidade);

    expect(plano.dias[0]?.alocadoMin).toBe(0);
    expect(plano.dias[1]?.alocadoMin).toBe(60);
  });

  it('nunca aloca mais do que a capacidade do dia', () => {
    const tarefas = [tarefa('Tarefa A', 500, null), tarefa('Tarefa B', 700, '2026-12-17')];

    const plano = planejar(tarefas, HOJE, sempre(240));

    for (const dia of plano.dias) expect(dia.alocadoMin).toBeLessThanOrEqual(dia.capacidadeMin);
  });
});

describe('planejar: confere com o teste de viabilidade por demanda acumulada', () => {
  /** PRNG simples e determinístico, para o teste repetir sempre o mesmo resultado. */
  function sorteador(semente: number): () => number {
    let estado = semente;
    return () => {
      estado = (estado + 0x6d2b79f5) | 0;
      let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Cabe se, para cada prazo D, a demanda até D não passa da capacidade de hoje até D. */
  function viavel(
    itens: readonly { prazo: DataISO; minutos: number }[],
    capacidade: (data: DataISO) => number,
  ): boolean {
    return itens.every(({ prazo }) => {
      const demanda = itens
        .filter((item) => item.prazo <= prazo)
        .reduce((soma, item) => soma + item.minutos, 0);
      let oferta = 0;
      for (let data = HOJE; data <= prazo; data = adicionarDias(data, 1))
        oferta += capacidade(data);
      return demanda <= oferta;
    });
  }

  it('dá a mesma resposta em 300 casos sorteados', () => {
    for (let semente = 1; semente <= 300; semente++) {
      const sortear = sorteador(semente);
      const capacidades = Array.from({ length: 60 }, () => Math.floor(sortear() * 5) * 60);
      const capacidade = (data: DataISO): number => {
        const indice = Math.round((Date.parse(data) - Date.parse(HOJE)) / 86_400_000);
        return capacidades[indice] ?? 0;
      };
      const itens = Array.from({ length: 1 + Math.floor(sortear() * 6) }, () => ({
        prazo: adicionarDias(HOJE, Math.floor(sortear() * 7)),
        minutos: 30 + Math.floor(sortear() * 8) * 30,
      }));
      const tarefas = itens.map((item, indice) =>
        tarefa(`Tarefa ${indice}`, item.minutos, item.prazo),
      );

      expect(planejar(tarefas, HOJE, capacidade).cabe, `semente ${semente}`).toBe(
        viavel(itens, capacidade),
      );
    }
  });
});
