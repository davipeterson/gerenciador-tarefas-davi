export interface ParDeCores {
  papel: string;
  texto: string;
  fundo: string;
  // Por extenso para o Tailwind gerar as classes
  classes: string;
}

export const PARES: Record<'escuro' | 'claro', readonly ParDeCores[]> = {
  escuro: [
    {
      papel: 'texto',
      texto: 'areia-100',
      fundo: 'carvao-950',
      classes: 'text-areia-100 bg-carvao-950',
    },
    {
      papel: 'suave',
      texto: 'cinza-500',
      fundo: 'carvao-950',
      classes: 'text-cinza-500 bg-carvao-950',
    },
    {
      papel: 'suave no card',
      texto: 'cinza-500',
      fundo: 'carvao-900',
      classes: 'text-cinza-500 bg-carvao-900',
    },
    {
      papel: 'destaque',
      texto: 'roxo-300',
      fundo: 'carvao-950',
      classes: 'text-roxo-300 bg-carvao-950',
    },
    {
      papel: 'erro',
      texto: 'vermelho-400',
      fundo: 'carvao-950',
      classes: 'text-vermelho-400 bg-carvao-950',
    },
    { papel: 'botao', texto: 'branco', fundo: 'roxo-700', classes: 'text-branco bg-roxo-700' },
  ],
  claro: [
    {
      papel: 'texto',
      texto: 'tinta-950',
      fundo: 'papel-200',
      classes: 'text-tinta-950 bg-papel-200',
    },
    {
      papel: 'suave',
      texto: 'tinta-600',
      fundo: 'papel-200',
      classes: 'text-tinta-600 bg-papel-200',
    },
    {
      papel: 'suave no card',
      texto: 'tinta-600',
      fundo: 'papel-300',
      classes: 'text-tinta-600 bg-papel-300',
    },
    {
      papel: 'destaque',
      texto: 'roxo-800',
      fundo: 'papel-200',
      classes: 'text-roxo-800 bg-papel-200',
    },
    {
      papel: 'erro',
      texto: 'vermelho-700',
      fundo: 'papel-200',
      classes: 'text-vermelho-700 bg-papel-200',
    },
    {
      papel: 'botao (hover)',
      texto: 'branco',
      fundo: 'roxo-800',
      classes: 'text-branco bg-roxo-800',
    },
  ],
};
