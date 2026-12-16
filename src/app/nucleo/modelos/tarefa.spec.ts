import { describe, expect, it } from 'vitest';
import { Tarefa } from './tarefa';
import { Prioridade, Status } from './tipos';

function criarTarefa(titulo = 'Gravar vídeo'): Tarefa {
  const resultado = Tarefa.criar({ titulo, prioridade: Prioridade.Media });
  if (!resultado.ok) throw new Error(resultado.erro);
  return resultado.valor;
}

describe('Tarefa', () => {
  it('nasce pendente, com título limpo e etiquetas normalizadas', () => {
    const resultado = Tarefa.criar({
      titulo: '  Revisar PR  ',
      prioridade: Prioridade.Alta,
      etiquetas: ['#Asimov', 'asimov'],
    });

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.valor.titulo).toBe('Revisar PR');
    expect(resultado.valor.status).toBe(Status.Pendente);
    expect(resultado.valor.prazo).toBeNull();
    expect(resultado.valor.etiquetas).toEqual(['asimov']);
  });

  it('não é criada com título inválido', () => {
    expect(Tarefa.criar({ titulo: ' ', prioridade: Prioridade.Baixa })).toEqual({
      ok: false,
      erro: 'O título precisa de ao menos 3 letras.',
    });
  });

  it('alterna entre pendente e concluída sem mexer na tarefa original', () => {
    const original = criarTarefa();

    const concluida = original.alternarStatus();
    expect(concluida).not.toBe(original);
    expect(concluida.concluida).toBe(true);
    expect(original.status).toBe(Status.Pendente);
    expect(concluida.alternarStatus().status).toBe(Status.Pendente);
  });

  it('guarda a estimativa e recusa valores fora do intervalo', () => {
    const boa = Tarefa.criar({
      titulo: 'Estudar',
      prioridade: Prioridade.Media,
      estimativaMin: 90,
    });
    expect(boa.ok && boa.valor.estimativaMin).toBe(90);

    for (const ruim of [0, -5, 1.5, 1441]) {
      expect(
        Tarefa.criar({ titulo: 'Estudar', prioridade: Prioridade.Media, estimativaMin: ruim }).ok,
      ).toBe(false);
    }
  });

  it('vai e volta do JSON sem perder dados', () => {
    const resultado = Tarefa.criar({
      titulo: 'Entregar semana 5',
      prioridade: Prioridade.Alta,
      prazo: '2026-12-15',
    });
    if (!resultado.ok) throw new Error(resultado.erro);

    const dados = resultado.valor.toJSON();
    expect(Tarefa.restaurar(dados).toJSON()).toEqual(dados);
  });
});
