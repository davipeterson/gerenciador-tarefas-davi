# Semana 05: Gerenciador de Tarefas v1

> Documento da entrega da semana 05. O README atual está em [README.md](../README.md).

Gerenciador de Tarefas da capacitação de Desktop da Asimov Jr. 2026.2, em Angular. Esta é a versão 1 (Semana 5, Angular Pt.1): reaproveita a modelagem da lista de tarefas da semana 3 e o design system da semana 4. Como visão única, a tela **A semana cabe?** pega as tarefas pendentes, com estimativa de tempo e prazo, e diz se dá para entregar tudo dentro das horas que sobram por dia.

**Aplicação publicada:** https://davipeterson.github.io/gerenciador-tarefas-davi/

![Lista de tarefas no tema escuro](./preview-lista.webp)

![Tela A semana cabe? no tema escuro](./preview-semana.webp)

## O que foi feito

### Requisitos mínimos

| Requisito                                             | Onde está                                                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Projeto criado com o Angular CLI                      | `ng new` padrão: componentes standalone, sem NgModules                                                                                                 |
| Ao menos 4 componentes reutilizáveis                  | 7 em `src/app/compartilhado/componentes/`: `item-tarefa`, `formulario-tarefa`, `filtro-status`, `selo-prazo`, `barra-carga`, `cabecalho`, `botao-tema` |
| Ao menos 2 rotas com navegação                        | `/tarefas`, `/tarefas/:id`, `/semana` e a página de erro, em `src/app/app.routes.ts`                                                                   |
| `@Input` e `@Output`                                  | `item-tarefa` (recebe a tarefa, emite `alternar` e `remover`), `filtro-status` (`valor` e `valorChange`), `formulario-tarefa` (emite `criar`)          |
| Data binding: interpolação, property, event e two-way | Interpolação `{{ }}` nos templates, property `[checked]`, event `(change)`, two-way `[(ngModel)]` no formulário e `[(valor)]` no filtro                |
| Control flow e pipe                                   | `@if`, `@for` com `track` e `@empty`; pipes `prazoRelativo`, `duracao` e `date`                                                                        |
| Criar, listar, concluir e remover em memória          | `TarefasStore` (`src/app/nucleo/tarefas.store.ts`); o armazenamento padrão é em memória                                                                |
| Tailwind CSS                                          | Tailwind v4 via PostCSS, com os tokens da semana 4 em `src/styles/tokens.css`                                                                          |

### Bônus

- **Pipes customizados:** `prazoRelativo` ("vence em 3 dias", "atrasada há 5 dias") e `duracao` (90 vira "1h30").
- **Filtro por status:** todas, pendentes e concluídas, com a contagem de cada uma. Combina com a busca e com o filtro por etiqueta.
- **Signals:** o estado das tarefas, os filtros e a capacidade por dia são `signal`, e o que deriva deles é `computed`.

### Visão única: A semana cabe?

Cada tarefa ganha uma estimativa em minutos. A tela `/semana` distribui as tarefas pendentes pelos próximos dias, na ordem do prazo, dentro das horas que o usuário tem em cada dia da semana (padrão de 6 h, editável em "horas por dia"). O resultado:

- um aviso no topo: "Cabe." ou "Não cabe. N tarefas passam do prazo e faltam 17h30 no total";
- os próximos 7 dias, cada um com uma barra de ocupação e as tarefas (ou pedaços de tarefa) que caem nele;
- a lista das tarefas que passam do prazo, com quanto falta de cada uma;
- a lista das tarefas sem estimativa, que ficam de fora do cálculo.

**Onde está no código:**

- `src/app/nucleo/utils/carga.ts`: a função `planejar`. Ordena por prazo (sem prazo por último, depois prioridade e data de criação) e preenche os dias um a um. Uma tarefa pode ser dividida entre dias.
- `src/app/nucleo/capacidade.store.ts`: as horas por dia da semana, guardadas no `localStorage`.
- `src/app/paginas/semana/`: a página, que liga o plano às barras e às listas.
- `src/app/compartilhado/componentes/barra-carga/`: a barra de ocupação do dia.

**Por que a ordem do prazo é suficiente:** essa é a estratégia "prazo mais próximo primeiro" (earliest deadline first). Se existe alguma forma de cumprir todos os prazos com a capacidade dada, ela também cumpre. Por isso o aviso "Cabe." ou "Não cabe." é uma resposta certa, e não só uma estimativa. O teste `carga.spec.ts` confere isso: sorteia 300 cenários e compara `planejar` com o critério clássico de viabilidade (para cada prazo, a demanda acumulada até ele não pode passar da capacidade acumulada até ele).

### Extras

- **Modelagem da semana 3 portada:** tipos, `Resultado<T>`, type guards, `Tarefa` imutável, filtros combináveis e validação, agora dentro do Angular.
- **Desfazer e refazer** (botões e `Ctrl+Z` / `Ctrl+Shift+Z`, fora dos campos de texto), com a mesma pilha de ações inversas da semana 3.
- **Armazenamento como porta:** `TarefasStore` depende de um `Armazenamento` injetado (`InjectionToken`). O padrão é em memória, como pede a semana, e o `app.config.ts` troca por `localStorage` para as tarefas não sumirem ao recarregar. Os dados lidos são validados, e o que está com formato errado é descartado.
- **Detalhe da tarefa** por parâmetro de rota (`withComponentInputBinding`, que entrega o `:id` como `@Input`).
- **Acessibilidade:** skip-link, foco movido para o conteúdo a cada troca de rota, `aria-current` no menu, `aria-pressed` nos filtros, erros ligados aos campos, e contraste AA nos dois temas conferido por teste.
- **Tema escuro e claro** com a mesma chave do `localStorage` das semanas 3 e 4.
- **CI com três checks** na `main` protegida, e deploy automático no GitHub Pages (veja [Fluxo de trabalho](#fluxo-de-trabalho)).
- **104 testes** com Vitest: modelo, utilitários, planejamento, stores, pipe, componentes principais, páginas, armazenamento e contraste.

Lighthouse (o mesmo `lhci` do CI, 3 medições por página, build de produção):

| Página     | Performance | Acessibilidade | Boas práticas | SEO |
| ---------- | :---------: | :------------: | :-----------: | :-: |
| `/tarefas` |   93 a 96   |      100       |      100      | 100 |
| `/semana`  |   96 a 98   |      100       |      100      | 100 |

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
      utils/                   # filtros, datas, rótulos e o cálculo da carga (carga.ts)
      historico/               # ações inversas e pilha do desfazer
      armazenamento/           # porta Armazenamento: memória e localStorage
      tarefas.store.ts         # estado das tarefas (signals)
      capacidade.store.ts      # horas por dia da semana
      tema.service.ts          # tema escuro e claro
    compartilhado/
      componentes/             # componentes reutilizáveis
      pipes/                   # prazoRelativo e duracao
    paginas/
      lista/                   # /tarefas
      detalhe/                 # /tarefas/:id
      semana/                  # /semana (visão única)
      nao-encontrada/
    design-system/             # contraste e pares de cor, usados nos testes
  fonts/                       # Anton, Geist e Geist Mono, hospedadas aqui
  styles/                      # tokens.css (@theme) e main.css (utilities e componentes)
```

Os componentes de `compartilhado/` não conhecem as stores: recebem dados por `@Input` e avisam por `@Output`. Quem fala com `TarefasStore` são as páginas.

## Decisões técnicas

| Decisão                                             | Por quê                                                                                                                                                                                               |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standalone e sem zone.js (o padrão do CLI)          | É o que o `ng new` gera hoje. A tela só atualiza quando um signal muda, então o estado precisa ser signal.                                                                                            |
| Signals e `computed` para o estado                  | O que a tela mostra deriva do estado (visíveis, contagem, plano). Nada precisa ser atualizado à mão.                                                                                                  |
| `Tarefa` imutável                                   | O signal só avisa quando a referência muda. Alterar a tarefa no lugar não atualizaria a tela, então cada mudança cria uma nova `Tarefa`.                                                              |
| `TarefasStore` como serviço injetável               | A lógica fica fora dos componentes e pode ser reaproveitada na semana 6, quando virar serviço com API.                                                                                                |
| `@Input()` e `@Output()` com decorators             | É o que o PDF pede e o que o curso ensina.                                                                                                                                                            |
| `Armazenamento` como `InjectionToken`               | A semana pede dados em memória. O token deixa o padrão em memória e permite trocar por `localStorage` ou por uma API depois.                                                                          |
| Ordem do prazo no `planejar`                        | Cumpre todos os prazos sempre que isso for possível, então o aviso da tela é uma resposta certa (veja a visão única).                                                                                 |
| Capacidade de 6 h por dia, editável                 | Valor padrão razoável, e cada pessoa ajusta o seu. Limitada entre 0 e 24 h.                                                                                                                           |
| Teste do `planejar` contra o critério clássico      | Comparar com uma segunda forma de calcular a mesma resposta pega erros que um exemplo escolhido à mão não pega.                                                                                       |
| Tailwind v4 com os tokens da semana 4               | Mesmo `@theme`, mesmas fontes e mesmas cores, sem refazer o design system.                                                                                                                            |
| `dark:` ligado ao `data-tema`                       | O botão de sol e lua decide o tema, e não a preferência do sistema.                                                                                                                                   |
| Fontes no repositório                               | Sem dependência externa e sem pedido a outro domínio.                                                                                                                                                 |
| Rota `**` e `404.html` no deploy                    | O GitHub Pages não conhece as rotas do Angular. Copiar `index.html` para `404.html` faz o F5 em `/tarefas/:id` funcionar.                                                                             |
| Lighthouse com `--base-href /` e uma pasta por rota | O build do CI roda na raiz, e o do deploy usa o caminho do repositório. O servidor do Lighthouse é estático, então o CI copia o `index.html` para `tarefas/` e `semana/` para medir as páginas reais. |

## Fluxo de trabalho

A `main` só recebe código com os três checks do CI verdes: **Lint (ESLint, Stylelint e Prettier)**, **Testes e build** e **Lighthouse (meta 90+)**. Quando algo entra na `main`, o deploy no GitHub Pages é automático.

| Branch                  | Pull Request | Issue                                                 |
| ----------------------- | ------------ | ----------------------------------------------------- |
| `chore/projeto-angular` | #9           | #1 Criar o projeto Angular com CI e deploy            |
| `feat/tailwind-tokens`  | #10          | #2 Configurar o Tailwind e os tokens do design system |
| `feat/modelo-tarefas`   | #11          | #3 Portar a modelagem da semana 3                     |
| `feat/store-signals`    | #12          | #4 Estado das tarefas com signals e armazenamento     |
| `feat/componentes`      | #13          | #5 Componentes reutilizáveis e pipes                  |
| `feat/rotas`            | #14          | #6 Rotas de lista, detalhe e página de erro           |
| `feat/visao-unica`      | #15          | #7 Visão única: A semana cabe?                        |
| `docs/readme-semana-05` | #16          | #8 Documentar a semana 05 no README                   |

Cada etapa saiu da branch `semana-05-angular` e voltou para ela por Pull Request. O PR final (#17) leva a semana para a `main`, com `Closes` de todas as issues. A label é `semana-05`, e a milestone "Semana 05 - Angular" tem o prazo da entrega. Os commits seguem Conventional Commits, com escopo.

## Dificuldades encontradas

- **Teste de formulário sem zone.js:** o teste "limpa os campos depois de emitir" falhava mesmo com a tela funcionando. Como o `ngModel` é assíncrono, o valor digitado não tinha chegado ao campo antes do envio, então a limpeza não aparecia. Resolvi esperando `fixture.whenStable()` depois de digitar.
- **Tarefa concluída aparecendo como atrasada:** vi no preview que uma tarefa concluída com prazo passado ganhava o selo de atrasada. Concluída agora mostra "concluída". Tirei também a opacidade que eu usava para esmaecer, porque ela baixava o contraste abaixo do AA, e passei a usar a cor suave com o título riscado.
- **Acessibilidade que o Lighthouse pegou:** a mensagem de lista vazia estava dentro do `role="list"`, o que quebra a regra de filhos obrigatórios (acessibilidade em 95). Passei a mensagem para fora da lista. O Lighthouse também reclamou do `robots.txt`, porque o fallback da SPA respondia com o `index.html`. Adicionei o arquivo.
- **TypeScript estrito:** `noPropertyAccessFromIndexSignature` e `exactOptionalPropertyTypes` exigiram ajustar o type guard dos dados lidos do `localStorage`, que agora usa `Partial<Record<keyof DadosTarefa, unknown>>` em vez de acessar propriedades de um objeto genérico.
- **Stylelint com `@apply`:** a regra `at-rule-prelude-no-invalid` não conhece o `@apply` do Tailwind, então desativei só ela.
- **Lighthouse medindo a página errada:** o `lhci` do CI só abria `/index.html`, que no app cai na página de erro. Passei a medir `/tarefas` e `/semana`. Servir com `serve -s` deu performance de 85 neste ambiente contra 93 a 98 com o servidor estático do próprio `lhci`, então ficei com ele e copiei o `index.html` para uma pasta por rota.
