import type { ValidationErrors, ValidatorFn } from '@angular/forms';
import type { Resultado } from '../../../nucleo/modelos/tipos';
import { validarEstimativa, validarTitulo } from '../../../nucleo/utils/tarefas';

/** O Angular espera null quando o campo é válido e um objeto de erros quando não é. */
function paraErros(resultado: Resultado<unknown>): ValidationErrors | null {
  return resultado.ok ? null : { mensagem: resultado.erro };
}

export const tituloValido: ValidatorFn = (controle) =>
  paraErros(validarTitulo(controle.value as string));

export const estimativaValida: ValidatorFn = (controle) =>
  paraErros(validarEstimativa(controle.value as number | null));
