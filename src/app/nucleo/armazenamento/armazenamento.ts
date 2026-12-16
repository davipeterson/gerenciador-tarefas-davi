export interface Armazenamento<T> {
  carregar(): T[];
  salvar(itens: readonly T[]): void;
}

/** Só guarda na memória da aba: o que se perde ao recarregar a página. */
export class ArmazenamentoEmMemoria<T> implements Armazenamento<T> {
  private itens: readonly T[];

  constructor(inicial: readonly T[] = []) {
    this.itens = inicial;
  }

  carregar(): T[] {
    return [...this.itens];
  }

  salvar(itens: readonly T[]): void {
    this.itens = itens;
  }
}

/**
 * Guarda uma lista no localStorage. O que é lido entra como unknown e só vira T
 * depois de passar pelo type guard recebido, então dado corrompido nunca chega à aplicação.
 */
export class ArmazenamentoLocal<T> implements Armazenamento<T> {
  constructor(
    private readonly chave: string,
    private readonly validar: (valor: unknown) => valor is T,
    private readonly storage: Storage = localStorage,
  ) {}

  carregar(): T[] {
    const bruto = this.storage.getItem(this.chave);
    if (bruto === null) return [];

    try {
      const dados: unknown = JSON.parse(bruto);
      const lista: unknown[] = Array.isArray(dados) ? dados : [];
      return lista.filter(this.validar);
    } catch {
      return [];
    }
  }

  salvar(itens: readonly T[]): void {
    this.storage.setItem(this.chave, JSON.stringify(itens));
  }
}
