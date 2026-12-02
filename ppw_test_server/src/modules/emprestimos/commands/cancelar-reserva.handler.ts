import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { CancelarReservaCommand } from './cancelar-reserva.command';
import { executarMutacaoEmprestimo } from './command-domain.helper';

@CommandHandler(CancelarReservaCommand)
export class CancelarReservaHandler implements ICommandHandler<CancelarReservaCommand, CommandIdResponseDto> {
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: CancelarReservaCommand): Promise<CommandIdResponseDto> {
    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.cancelarReserva(),
      (emprestimo) => ({
        autorAcao: emprestimo.props.usuarioNome,
        justificativa: 'Reserva cancelada pelo solicitante ou operador.',
      }),
    );
  }
}
