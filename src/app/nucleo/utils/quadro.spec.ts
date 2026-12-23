import { describe, expect, it } from 'vitest';
import { Tarefa } from '../modelos/tarefa';
import { Prioridade } from '../modelos/tipos';
import type { DataISO, NovaTarefa } from '../modelos/tipos';
import { avaliarEncaixe, montarQuadro } from './quadro';
import type { DiaDoQuadro, Quadro } from './quadro';

const HOJE: DataISO = '2026-12-28';

function tarefa(dados: Partial<NovaTarefa>, dia: DataISO | null = null): Tarefa {
  const resultado = Tarefa.criar({ titulo: 'Tarefa', prioridade: Prioridade.Media, ...dados });
  if (!resultado.ok) throw new Error(resultado.erro);
  return resultado.valor.moverPara(dia);
}

const montar = (tarefas: Tarefa[]): Quadro => montarQuadro(tarefas, HOJE, () => 120);

function primeiroDia(tarefas: Tarefa[]): DiaDoQuadro {
  const dia = montar(tarefas).dias[0];
  if (dia === undefined) throw new Error('Quadro sem dias');
  return dia;
}

describe('montarQuadro', () => {
  it('põe cada tarefa no seu dia e soma os minutos, atravessando o ano', () => {
    const quadro = montar([
      tarefa({ estimativaMin: 60 }, '2027-01-01'),
      tarefa({ estimativaMin: 30 }, '2027-01-01'),
      tarefa({}),
    ]);

    expect(quadro.dias).toHaveLength(7);
    expect(quadro.dias.find((dia) => dia.data === '2027-01-01')?.ocupadoMin).toBe(90);
    expect(quadro.semDia).toHaveLength(1);
  });

  it('devolve para "sem dia" o que ficou em um dia que já passou e ignora concluídas', () => {
    const quadro = montar([tarefa({}, '2026-12-27'), tarefa({}, HOJE).alternarStatus()]);

    expect(quadro.semDia).toHaveLength(1);
    expect(quadro.dias[0]?.tarefas).toHaveLength(0);
  });
});

describe('avaliarEncaixe', () => {
  it('diz se a tarefa cabe ou estoura as horas do dia', () => {
    const dia = primeiroDia([tarefa({ estimativaMin: 60 }, HOJE)]);

    expect(avaliarEncaixe(tarefa({ estimativaMin: 60 }), dia)).toBe('cabe');
    expect(avaliarEncaixe(tarefa({ estimativaMin: 61 }), dia)).toBe('estoura');
  });

  it('não conta a tarefa duas vezes no dia em que ela já está', () => {
    const nela = tarefa({ estimativaMin: 100 }, HOJE);

    expect(avaliarEncaixe(nela, primeiroDia([nela]))).toBe('cabe');
  });

  it('avisa quando o dia vem depois do prazo', () => {
    const dia = primeiroDia([]);

    expect(avaliarEncaixe(tarefa({ prazo: '2026-12-27' }), dia)).toBe('depois-do-prazo');
    expect(avaliarEncaixe(tarefa({ prazo: HOJE }), dia)).toBe('cabe');
  });
});
