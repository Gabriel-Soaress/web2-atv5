import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { executarMutacaoEmprestimo } from './command-domain.helper';
import { RenovarPrazoEmprestimoCommand } from './renovar-prazo-emprestimo.command';

@CommandHandler(RenovarPrazoEmprestimoCommand)
export class RenovarPrazoEmprestimoHandler
  implements ICommandHandler<RenovarPrazoEmprestimoCommand, CommandIdResponseDto>
{
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: RenovarPrazoEmprestimoCommand): Promise<CommandIdResponseDto> {
    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.renovarPrazo(),
      (emprestimo) => ({
        autorAcao: emprestimo.props.usuarioNome,
        justificativa: `Renovação de prazo concedida. Total de renovações: ${emprestimo.props.renovacoesCount}.`,
      }),
    );
  }
}
