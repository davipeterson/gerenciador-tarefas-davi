# Gerenciador de Tarefas

Gerenciador de Tarefas da capacitação de Desktop da Asimov Jr. 2026.2, em Angular. Esta é a versão 2 (Semana 6, Angular Pt.2): formulário reativo, consumo de API, guard, lazy loading e o **Quadro da semana**, em que eu arrasto cada tarefa para o dia em que vou fazer.

**Aplicação publicada:** https://davipeterson.github.io/gerenciador-tarefas-davi/

A entrega da versão 1 está documentada em [docs/semana-05.md](./docs/semana-05.md).

![Quadro da semana com uma tarefa sendo arrastada: cada dia avisa se ela cabe, se estoura as horas ou se passa do prazo](./docs/preview-quadro.webp)

## O que foi feito

### Requisitos mínimos

| Requisito                                        | Onde está                                                                                                                                       |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Lógica de dados em service com injeção           | `TarefasStore`, `CapacidadeStore`, `FeriadosService` e `AgendaService`, em `src/app/nucleo/`, usados nas páginas com `inject()`                 |
| Formulário reativo com validações e erros        | `formulario-tarefa`, com `FormGroup` e validadores próprios em `validadores.ts`. O erro aparece ao sair do campo ou ao tentar enviar            |
| API via `HttpClient`, com carregamento e erro    | `feriados.service.ts` busca os feriados nacionais na [BrasilAPI](https://brasilapi.com.br/). `aviso-feriados` mostra carregando, pronto ou erro |
| Observables ou Signals para o estado das tarefas | Signals no `TarefasStore`. Observables (RxJS) na requisição HTTP                                                                                |
| Ao menos um guard de rota                        | `tarefaExiste`, em `src/app/nucleo/guards/`: só abre `/tarefas/:id` se a tarefa existir                                                         |
| Ao menos um componente novo                      | `coluna-dia`, `cartao-tarefa` e `aviso-feriados`, em `src/app/compartilhado/componentes/`                                                       |

### Bônus

- **Lazy loading:** todas as rotas usam `loadComponent`. O código de cada página só é baixado quando a rota abre.
- **Interceptor HTTP:** `errosInterceptor` vale para toda requisição. Limita a espera a 8 segundos, tenta mais uma vez e troca o erro técnico por uma mensagem legível.
- **Tema claro e escuro:** botão de sol e lua no cabeçalho, com a escolha guardada no navegador.

### Visão única: Quadro da semana

Na semana 5, a tela "A semana cabe?" distribuía as tarefas sozinha. No quadro (`/quadro`), quem decide o dia sou eu, e a tela responde **enquanto** eu arrasto. Cada um dos próximos 7 dias mostra um destes avisos:

- **cabe aqui:** sobra tempo no dia para a tarefa;
- **estoura o dia:** a soma das estimativas passa das horas disponíveis;
- **passa do prazo:** o dia vem depois do prazo da tarefa.

O aviso não impede de soltar. O dia que ficou cheio demais mostra quanto passou, e dá para desfazer. Os feriados vêm da API e ficam com zero horas, também na tela "A semana cabe?".

**Onde está no código:**

- `src/app/nucleo/utils/quadro.ts`: `montarQuadro` separa as tarefas por dia e `avaliarEncaixe` escolhe o aviso;
- `src/app/paginas/quadro/`: a página. O signal `arrastada` guarda a tarefa que está sendo arrastada;
- `src/app/compartilhado/componentes/coluna-dia/`: a coluna que recebe a tarefa, com o `drag-drop` do Angular CDK;
- `src/app/nucleo/agenda.service.ts`: junta as horas por dia com os feriados.

### Extras

- **Quadro sem mouse:** cada cartão tem um seletor de dia que faz o mesmo que arrastar. Depois de mover, o foco do teclado acompanha o cartão.
- **Desfazer:** mover uma tarefa entra no mesmo histórico de criar, concluir e remover.
- **Dados antigos continuam valendo:** as tarefas salvas na versão 1 não têm o campo `dia` e são lidas como "sem dia".
- **116 testes** com Vitest, incluindo o interceptor, o serviço de feriados com respostas simuladas, o guard e o quadro.

Lighthouse (o mesmo `lhci` do CI, 3 medições por página, build de produção, no meu ambiente de teste):

| Página     | Performance | Acessibilidade | Boas práticas | SEO |
| ---------- | :---------: | :------------: | :-----------: | :-: |
| `/tarefas` |   89 a 93   |      100       |      100      | 100 |
| `/quadro`  |   82 a 93   |      100       |      96       | 100 |
| `/semana`  |   92 a 93   |      100       |      96       | 100 |

O CI considera a melhor das 3 medições. O 96 em boas práticas foi medido sem acesso à BrasilAPI, porque o erro de rede aparece no console.

## Como rodar

Precisa de Node 22.22 ou mais novo (22, 24 ou 26).

```bash
git clone https://github.com/davipeterson/gerenciador-tarefas-davi.git
cd gerenciador-tarefas-davi
npm ci
npm start          # http://localhost:4200
```

Outros comandos:

```bash
npm test           # testes (Vitest)
npm run typecheck  # TypeScript estrito, app e testes
npm run lint       # ESLint, com as regras de acessibilidade dos templates
npm run lint:css   # Stylelint
npm run format:check
npm run build      # build de produção em dist/
```

## Estrutura

```text
src/
  app/
    nucleo/                    # regra da aplicação, sem tela
      modelos/                 # tipos, validação e a classe Tarefa (imutável)
      utils/                   # filtros, datas, carga.ts (semana 5) e quadro.ts (semana 6)
      historico/               # ações inversas e pilha do desfazer
      armazenamento/           # porta Armazenamento: memória e localStorage
      guards/                  # tarefaExiste
      http/                    # errosInterceptor
      tarefas.store.ts         # estado das tarefas (signals)
      capacidade.store.ts      # horas por dia da semana
      feriados.service.ts      # feriados da BrasilAPI
      agenda.service.ts        # horas do dia, já descontando feriados
      tema.service.ts          # tema escuro e claro
    compartilhado/
      componentes/             # componentes reutilizáveis
      pipes/                   # prazoRelativo e duracao
    paginas/
      lista/                   # /tarefas
      detalhe/                 # /tarefas/:id
      quadro/                  # /quadro (visão única da semana 6)
      semana/                  # /semana (visão única da semana 5)
      nao-encontrada/
    design-system/             # contraste e pares de cor, usados nos testes
  fonts/                       # Anton, Geist e Geist Mono, hospedadas aqui
  styles/                      # tokens.css (@theme) e main.css (utilities e componentes)
```

Os componentes de `compartilhado/` recebem dados por `@Input` e avisam por `@Output`. Quem fala com os services são as páginas.

## Decisões técnicas

| Decisão                                    | Por quê                                                                                                                                                           |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API pública em vez de JSON Server          | O GitHub Pages só entrega arquivos, então o JSON Server não rodaria no site publicado. O PDF aceita as duas opções, e os feriados mudam o planejamento da semana. |
| Tarefas no `localStorage`                  | A API pública é só de leitura. O `TarefasStore` continua dependendo da porta `Armazenamento`, que pode virar Firebase na semana 7.                                |
| Validadores que chamam as regras do núcleo | A regra do título e da estimativa existe em um lugar só. O formulário só traduz o resultado para o formato de erro do Angular.                                    |
| Guard com `canMatch`                       | Se a tarefa não existe, o roteador ignora a rota e cai na página de erro, sem trocar o endereço e sem baixar a página de detalhe.                                 |
| `takeUntilDestroyed` na requisição         | A inscrição é encerrada junto com o service. A requisição também completa sozinha quando a resposta chega.                                                        |
| Página não quebra sem a API                | Se os feriados não vierem, as horas normais continuam valendo, e a tela oferece tentar de novo.                                                                   |
| Angular CDK para arrastar                  | É a biblioteca oficial, funciona com mouse e com toque, e só é baixada na página do quadro.                                                                       |
| Avisar em vez de bloquear                  | Às vezes a pessoa quer mesmo passar das horas do dia. A tela mostra a consequência e deixa a decisão com ela.                                                     |
| Tarefa de um dia que já passou             | Volta para "sem dia" no quadro, para não sumir da tela.                                                                                                           |

## Fluxo de trabalho

A `main` só recebe código com os três checks do CI verdes: **Lint (ESLint, Stylelint e Prettier)**, **Testes e build** e **Lighthouse (meta 90+)**. Quando algo entra na `main`, o deploy no GitHub Pages é automático.

| Branch                    | Pull Request | Issue                                  |
| ------------------------- | ------------ | -------------------------------------- |
| `feat/formulario-reativo` | #24          | #18 Formulário reativo com validações  |
| `feat/rotas-lazy-guard`   | #25          | #19 Lazy loading e guard de rota       |
| `feat/feriados-api`       | #26          | #20 Feriados pela API, com interceptor |
| `feat/dia-planejado`      | #27          | #21 Dia planejado em cada tarefa       |
| `feat/quadro-semana`      | #28          | #22 Visão única: Quadro da semana      |
| `docs/readme-semana-06`   | #29          | #23 Documentar a semana 06 no README   |

Cada etapa volta por Pull Request para a branch `semana-06-angular`. O PR final (#30) leva a semana para a `main`, com `Closes` de todas as issues. A label é `semana-06`, e a milestone "Semana 06 - Angular" tem o prazo da entrega.

## Dificuldades encontradas

- **Produtividade em viagem:** fiz esta semana viajando, e foi difícil render fora da rotina.
- **JSON Server e GitHub Pages:** a primeira ideia era usar o JSON Server, mas ele precisa de um servidor rodando. Troquei por uma API pública que tem uso real no quadro.
- **Virada do ano:** a API responde um ano por vez, e no fim de dezembro os próximos 7 dias chegam a janeiro. O serviço pede os dois anos quando precisa.
- **Foco perdido ao mover pelo teclado:** o cartão é recriado na outra coluna, e o foco sumia. A página devolve o foco para o seletor do cartão depois que a tela atualiza.
- **Cabeçalho no celular:** com o terceiro link, o menu passou da largura da tela. No celular, o nome do projeto virou só `~/`.
