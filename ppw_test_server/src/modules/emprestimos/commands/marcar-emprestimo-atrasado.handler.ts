import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { executarMutacaoEmprestimo } from './command-domain.helper';
import { MarcarEmprestimoAtrasadoCommand } from './marcar-emprestimo-atrasado.command';

@CommandHandler(MarcarEmprestimoAtrasadoCommand)
export class MarcarEmprestimoAtrasadoHandler
  implements ICommandHandler<MarcarEmprestimoAtrasadoCommand, CommandIdResponseDto>
{
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: MarcarEmprestimoAtrasadoCommand): Promise<CommandIdResponseDto> {
    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.marcarAtrasado(),
      (emprestimo) => ({
        autorAcao: 'SISTEMA',
        justificativa: `Item marcado com status ATRASADO por superação do prazo de devolução. Multa estimada: R$ ${emprestimo.props.valorMulta.toFixed(2)}.`,
      }),
    );
  }
}
