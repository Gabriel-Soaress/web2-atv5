import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { executarMutacaoEmprestimo } from './command-domain.helper';
import { CorrigirDadosEmprestimoCommand } from './corrigir-dados-emprestimo.command';

@CommandHandler(CorrigirDadosEmprestimoCommand)
export class CorrigirDadosEmprestimoHandler
  implements ICommandHandler<CorrigirDadosEmprestimoCommand, CommandIdResponseDto>
{
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: CorrigirDadosEmprestimoCommand): Promise<CommandIdResponseDto> {
    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.atualizarDados(command.tituloItem, command.tipoItem, command.usuarioNome),
      (emprestimo) => ({
        autorAcao: emprestimo.props.usuarioNome,
        justificativa: `Correção cadastral realizada (Item: ${emprestimo.props.tituloItem}).`,
      }),
    );
  }
}
