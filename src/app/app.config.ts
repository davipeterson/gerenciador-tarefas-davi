import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { ArmazenamentoLocal } from './nucleo/armazenamento/armazenamento';
import { ARMAZENAMENTO_TAREFAS } from './nucleo/armazenamento/armazenamento.token';
import { ehDadosTarefa } from './nucleo/modelos/validacao';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    {
      provide: ARMAZENAMENTO_TAREFAS,
      useFactory: () => new ArmazenamentoLocal('tarefas', ehDadosTarefa),
    },
  ],
};
