import { Prioridade } from '../modelos/tipos';

export const ROTULO_PRIORIDADE: Record<Prioridade, string> = {
  [Prioridade.Baixa]: 'baixa',
  [Prioridade.Media]: 'média',
  [Prioridade.Alta]: 'alta',
};
