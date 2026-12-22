import type { DadosTarefa, DataISO } from '../modelos/tipos';
import { garantirExaustivo } from '../utils/tarefas';

/** Tudo o que muda a lista vira uma ação. O campo "tipo" diz quais dados cada ação carrega. */
export type Acao =
  | { readonly tipo: 'criar'; readonly tarefa: DadosTarefa; readonly posicao: number }
  | { readonly tipo: 'remover'; readonly tarefa: DadosTarefa; readonly posicao: number }
  | { readonly tipo: 'alternar-status'; readonly id: string }
  | {
      readonly tipo: 'mover';
      readonly id: string;
      readonly de: DataISO | null;
      readonly para: DataISO | null;
    };

/** Desfazer uma ação é aplicar o inverso dela. */
export function inverter(acao: Acao): Acao {
  switch (acao.tipo) {
    case 'criar':
      return { ...acao, tipo: 'remover' };
    case 'remover':
      return { ...acao, tipo: 'criar' };
    case 'alternar-status':
      return acao;
    case 'mover':
      return { ...acao, de: acao.para, para: acao.de };
    default:
      return garantirExaustivo(acao);
  }
}
