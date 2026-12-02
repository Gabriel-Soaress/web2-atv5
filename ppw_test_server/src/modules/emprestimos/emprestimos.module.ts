import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CancelarReservaHandler } from './commands/cancelar-reserva.handler';
import { CorrigirDadosEmprestimoHandler } from './commands/corrigir-dados-emprestimo.handler';
import { CriarReservaHandler } from './commands/criar-reserva.handler';
import { ExcluirEmprestimoHandler } from './commands/excluir-emprestimo.handler';
import { MarcarEmprestimoAtrasadoHandler } from './commands/marcar-emprestimo-atrasado.handler';
import { RegistrarDevolucaoHandler } from './commands/registrar-devolucao.handler';
import { RegistrarRetiradaHandler } from './commands/registrar-retirada.handler';
import { RenovarPrazoEmprestimoHandler } from './commands/renovar-prazo-emprestimo.handler';
import { EmprestimosController } from './controllers/emprestimos.controller';
import { EMPRESTIMO_WRITE_REPOSITORY } from './domain/ports/emprestimo.write.repository';
import { EmprestimoPrismaWriteRepository } from './infrastructure/adapters/emprestimo.prisma.write.repository';
import { GetEmprestimoByIdHandler } from './queries/get-emprestimo-by-id.handler';
import { GetHistoricoEmprestimoHandler } from './queries/get-historico-emprestimo.handler';
import { ListEmprestimosSummaryHandler } from './queries/list-emprestimos-summary.handler';

const CommandHandlers = [
  CriarReservaHandler,
  RegistrarRetiradaHandler,
  RenovarPrazoEmprestimoHandler,
  RegistrarDevolucaoHandler,
  CancelarReservaHandler,
  MarcarEmprestimoAtrasadoHandler,
  CorrigirDadosEmprestimoHandler,
  ExcluirEmprestimoHandler,
];

const QueryHandlers = [
  ListEmprestimosSummaryHandler,
  GetEmprestimoByIdHandler,
  GetHistoricoEmprestimoHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [EmprestimosController],
  providers: [
    {
      provide: EMPRESTIMO_WRITE_REPOSITORY,
      useClass: EmprestimoPrismaWriteRepository,
    },
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class EmprestimosModule {}
