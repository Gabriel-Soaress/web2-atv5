# Atividade 5 — Refatoração para Arquitetura CQRS (Command Query Responsibility Segregation)

> **Disciplina:** Programação Web II (PPW II)  
> **Tema 08:** Controle de Empréstimo de Livros e Equipamentos Internos  
> **Aluno:** Gabriel Soares Pedrosa (`bi3041271`)  
> **Branch da Entrega:** `refactor/cqrs`

---

## 1. Como o Módulo `emprestimos` foi Dividido (CQRS Estrito)

Nesta atividade, eliminamos os serviços genéricos ("God Services" como `OperacoesEmprestimoService` e `emprestimo.actions.ts`) e segregamos completamente as operações de **alteração de estado (Commands)** das operações de **leitura e projeção de dados (Queries)** tanto no **Backend (NestJS + `@nestjs/cqrs`)** quanto no **Frontend (Next.js App Router)**.

### Estrutura do Backend (`ppw_test_server/src/modules/emprestimos/`)

```text
src/modules/emprestimos/
├── commands/                                 # Intenções de negócio (Escrita) — retornam apenas { id } ou void
│   ├── criar-reserva.command.ts / .handler.ts
│   ├── registrar-retirada.command.ts / .handler.ts
│   ├── renovar-prazo-emprestimo.command.ts / .handler.ts
│   ├── registrar-devolucao.command.ts / .handler.ts
│   ├── cancelar-reserva.command.ts / .handler.ts
│   ├── marcar-emprestimo-atrasado.command.ts / .handler.ts
│   ├── corrigir-dados-emprestimo.command.ts / .handler.ts
│   └── excluir-emprestimo.command.ts / .handler.ts
├── queries/                                  # Consultas puras (Leitura) — side-effect free, retornam Read Models
│   ├── list-emprestimos-summary.query.ts / .handler.ts
│   ├── get-emprestimo-by-id.query.ts / .handler.ts
│   ├── get-historico-emprestimo.query.ts / .handler.ts
│   └── emprestimo-projection.helper.ts
├── dtos/                                     # Contratos estritamente segregados
│   ├── emprestimo-command.dto.ts             # Payloads de entrada + CommandIdResponseDto ({ id })
│   └── emprestimo-read.dto.ts                # Read Models projetados p/ Next.js
├── domain/                                   # Entidade rica, Value Object (FSM), CalculadoraMultaService, Write Port
├── infrastructure/                           # EmprestimoPrismaWriteRepository (ACID + Lazy Expiration) e Write Mapper
└── controllers/
    └── emprestimos.controller.ts             # Injeta apenas CommandBus e QueryBus
```

### Segregação no Frontend (`ppw_test_client/src/features/emprestimos/`)

- **`api/emprestimo.commands.ts` (`'use server'`):** Contém apenas chamadas de mutação (`criarReservaCommand`, `registrarRetiradaCommand`, `renovarPrazoCommand`, `registrarDevolucaoCommand`, `cancelarReservaCommand`, `corrigirDadosEmprestimoCommand`, `excluirEmprestimoCommand`), tratando o retorno restrito `{ id }` / `204` e disparando `revalidatePath`.
- **`api/emprestimo.queries.ts` (`'use server'`):** Contém apenas consultas (`listEmprestimosSummaryQuery`, `getEmprestimoByIdQuery`, `getHistoricoEmprestimoQuery`) consumindo os Read Models projetados.
- **`type/emprestimo-command.type.ts` & `type/emprestimo-read.type.ts`:** Separam contratos de envio (Commands) dos DTOs de projeção da tela (Read Models com `statusLabel`, `valorMultaFormatado`, `totalEventosHistorico`, `resumo` agregado e flags `podeRetirar`/`podeRenovar`/`podeDevolver`/`podeCancelar`/`podeEditar`).

---

## 2. Diagrama de Fluxo: Caminho de um Command vs. Caminho de uma Query

```mermaid
flowchart LR
    subgraph Client ["Frontend Next.js (App Router)"]
        UI["EmprestimosTable / Dialogs"]
        CMD_ACT["api/emprestimo.commands.ts<br/>('use server')"]
        QRY_ACT["api/emprestimo.queries.ts<br/>('use server')"]
    end

    subgraph Server ["Backend NestJS (src/modules/emprestimos)"]
        CTRL["EmprestimosController<br/>(CommandBus + QueryBus)"]

        subgraph WriteSide ["Lado de Escrita (Commands)"]
            CBUS["CommandBus"]
            CHANDLER["CommandHandlers<br/>(ex: RegistrarDevolucaoHandler)"]
            DOM["Domínio DDD<br/>(EmprestimoEntity / FSM / Multas)"]
            WREPO["EmprestimoPrismaWriteRepository<br/>($transaction ACID + Audit Log)"]
        end

        subgraph ReadSide ["Lado de Leitura (Queries - Side-Effect Free)"]
            QBUS["QueryBus"]
            QHANDLER["QueryHandlers<br/>(ex: ListEmprestimosSummaryHandler)"]
            PROJ["Read Models (Projeção + _count)"]
        end
    end

    DB[("PostgreSQL<br/>web2_A1_emprestimos<br/>web2_A3_historico_emprestimos")]

    %% Fluxo Command
    UI -->|"Ação de Mutação"| CMD_ACT
    CMD_ACT -->|"POST / PATCH / PUT / DELETE"| CTRL
    CTRL --> CBUS --> CHANDLER --> DOM --> WREPO -->|"INSERT / UPDATE + Audit Log"| DB
    WREPO -.->|"Retorna apenas { id } ou void"| CMD_ACT

    %% Fluxo Query
    UI -->|"Listagem / Detalhes / Histórico"| QRY_ACT
    QRY_ACT -->|"GET (Leitura Pura)"| CTRL
    CTRL --> QBUS --> QHANDLER -->|"SELECT otimizado com _count / join"| DB
    QHANDLER --> PROJ -.->|"Read Model achatado + resumo"| QRY_ACT
```

---

## 3. Regras Arquiteturais Garantidas

1. **Commands expressam intenção de negócio e não retornam entidades:**
   - Todos os endpoints de escrita (`POST /emprestimos/reservar`, `POST /emprestimos/:id/retirar`, `POST /emprestimos/:id/renovar`, `POST /emprestimos/:id/devolver`, `POST /emprestimos/:id/cancelar`, `PUT /emprestimos/:id`) retornam **apenas `{ "id": "..." }`** (`CommandIdResponseDto`).
   - O `DELETE /emprestimos/:id` retorna **`void` (`HTTP 204 No Content`)**.
2. **Queries são 100% livres de efeitos colaterais (*side-effect free*):**
   - Os `QueryHandlers` injetam exclusivamente `PrismaService` usando `select` otimizado e `_count` de relacionamento.
   - Nenhuma Query executa `UPDATE`, `INSERT`, mutação de entidade ou chamada ao `WriteRepository`.
   - O cálculo de projeção temporal de exibição (atraso / expiração) e as métricas de resumo (`reservados`, `ativos`, `atrasados`, `finalizados`, `totalMultas`) ocorrem de forma pura em memória no Read Model.

---

## 4. Como Executar o Projeto

### Backend (`ppw_test_server` — Porta 8001)
```bash
cd ppw_test_server
npm install
npx prisma generate
npm run start:dev
```

### Frontend (`ppw_test_client` — Porta 3000)
```bash
cd ppw_test_client
npm install
npm run dev
```

*(No Windows, você também pode usar `iniciar-servidores.bat` na raiz do repositório).*
