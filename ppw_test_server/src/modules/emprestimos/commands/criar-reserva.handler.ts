import { Inject, UnprocessableEntityException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { randomUUID } from 'node:crypto';
import { EmprestimoEntity } from '../domain/entity/emprestimo.entity';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';
import { tratarErroDominio } from './command-domain.helper';
import { CriarReservaCommand } from './criar-reserva.command';

@CommandHandler(CriarReservaCommand)
export class CriarReservaHandler implements ICommandHandler<CriarReservaCommand, CommandIdResponseDto> {
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: CriarReservaCommand): Promise<CommandIdResponseDto> {
    await this.writeRepo.processarExpiracoesLazy();

    const statusBloqueio = await this.writeRepo.verificarBloqueioUsuario(command.usuarioNome);
    if (statusBloqueio.bloqueado) {
      throw new UnprocessableEntityException(statusBloqueio.motivo);
    }

    const disponivel = await this.writeRepo.verificarDisponibilidadeItem(command.tituloItem);
    if (!disponivel) {
      throw new UnprocessableEntityException(
        `O item '${command.tituloItem}' já possui uma reserva ou empréstimo ativo no momento.`,
      );
    }

    let entity: EmprestimoEntity;
    try {
      entity = EmprestimoEntity.createReserva(
        command.tituloItem,
        command.tipoItem,
        command.usuarioNome,
        command.id?.trim() || randomUUID(),
      );
    } catch (err) {
      tratarErroDominio(err);
    }

    const id = await this.writeRepo.create(entity, {
      autorAcao: command.usuarioNome,
      justificativa: `Reserva inicial realizada com sucesso para o usuário ${command.usuarioNome}. Prazo limite para retirada de 48 horas.`,
    });

    return new CommandIdResponseDto(id);
  }
}
