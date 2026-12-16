import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Tema = 'escuro' | 'claro';

const CHAVE = 'tema';

/** Guarda o tema no <html> (data-tema) e no localStorage, com a mesma chave das semanas 3 e 4. */
@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly raiz = inject(DOCUMENT).documentElement;
  readonly tema = signal<Tema>(this.lerSalvo());

  constructor() {
    this.raiz.setAttribute('data-tema', this.tema());
  }

  alternar(): void {
    const novo: Tema = this.tema() === 'escuro' ? 'claro' : 'escuro';
    this.tema.set(novo);
    this.raiz.setAttribute('data-tema', novo);
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      // Sem localStorage (modo privado, por exemplo), o tema vale só até recarregar.
    }
  }

  private lerSalvo(): Tema {
    try {
      return localStorage.getItem(CHAVE) === 'claro' ? 'claro' : 'escuro';
    } catch {
      return 'escuro';
    }
  }
}
