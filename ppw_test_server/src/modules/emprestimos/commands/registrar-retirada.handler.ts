import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { executarMutacaoEmprestimo } from './command-domain.helper';
import { RegistrarRetiradaCommand } from './registrar-retirada.command';

@CommandHandler(RegistrarRetiradaCommand)
export class RegistrarRetiradaHandler implements ICommandHandler<RegistrarRetiradaCommand, CommandIdResponseDto> {
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: RegistrarRetiradaCommand): Promise<CommandIdResponseDto> {
    await this.writeRepo.processarExpiracoesLazy();

    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.registrarRetirada(),
      (emprestimo) => ({
        autorAcao: emprestimo.props.usuarioNome,
        justificativa: 'Retirada do item realizada com sucesso. Prazo de devolução definido para 7 dias.',
      }),
    );
  }
}
