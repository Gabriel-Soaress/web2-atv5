import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { executarMutacaoEmprestimo } from './command-domain.helper';
import { RegistrarDevolucaoCommand } from './registrar-devolucao.command';

@CommandHandler(RegistrarDevolucaoCommand)
export class RegistrarDevolucaoHandler implements ICommandHandler<RegistrarDevolucaoCommand, CommandIdResponseDto> {
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: RegistrarDevolucaoCommand): Promise<CommandIdResponseDto> {
    return executarMutacaoEmprestimo(
      this.writeRepo,
      command.id,
      (emprestimo) => emprestimo.registrarDevolucao(command.temAvaria, command.descricaoAvaria),
      (emprestimo) => {
        let justificativa = command.temAvaria
          ? `Devolução com avaria constatada: "${command.descricaoAvaria || 'Sem descrição'}"`
          : 'Devolução regular concluída sem avarias.';

        if (emprestimo.props.diasAtraso > 0) {
          justificativa += ` | Multa progressiva aplicada: R$ ${emprestimo.props.valorMulta.toFixed(2)} (${emprestimo.props.diasAtraso} dias de atraso).`;
        }

        return {
          autorAcao: emprestimo.props.usuarioNome,
          justificativa,
        };
      },
    );
  }
}
