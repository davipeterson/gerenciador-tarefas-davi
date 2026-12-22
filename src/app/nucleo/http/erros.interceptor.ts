import { HttpErrorResponse } from '@angular/common/http';
import type { HttpInterceptorFn } from '@angular/common/http';
import { TimeoutError, catchError, retry, throwError, timeout } from 'rxjs';

const LIMITE_MS = 8000;

function mensagemDe(erro: unknown): string {
  if (erro instanceof TimeoutError) return 'O servidor demorou demais para responder.';
  if (!(erro instanceof HttpErrorResponse)) return 'Algo deu errado na requisição.';
  if (erro.status === 0) return 'Sem conexão com o servidor.';
  if (erro.status >= 500) return 'O servidor está com problemas.';
  return `O servidor recusou o pedido (código ${erro.status}).`;
}

/** Vale para toda requisição: limite de tempo, uma nova tentativa e erro com mensagem legível. */
export const errosInterceptor: HttpInterceptorFn = (requisicao, proximo) =>
  proximo(requisicao).pipe(
    timeout(LIMITE_MS),
    retry(1),
    catchError((erro: unknown) => throwError(() => new Error(mensagemDe(erro)))),
  );
