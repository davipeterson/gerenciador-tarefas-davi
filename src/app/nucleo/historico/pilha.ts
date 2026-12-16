/** Pilha genérica com limite: ao passar do limite, descarta o item mais antigo. */
export class Pilha<T> {
  private readonly itens: T[] = [];

  constructor(private readonly limite = 50) {}

  empilhar(item: T): void {
    this.itens.push(item);
    if (this.itens.length > this.limite) this.itens.shift();
  }

  desempilhar(): T | undefined {
    return this.itens.pop();
  }

  limpar(): void {
    this.itens.length = 0;
  }

  get tamanho(): number {
    return this.itens.length;
  }
}
