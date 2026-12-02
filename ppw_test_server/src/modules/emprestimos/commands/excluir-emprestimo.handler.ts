import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EMPRESTIMO_WRITE_REPOSITORY,
  EmprestimoWriteRepository,
} from '../domain/ports/emprestimo.write.repository';
import { ExcluirEmprestimoCommand } from './excluir-emprestimo.command';

@CommandHandler(ExcluirEmprestimoCommand)
export class ExcluirEmprestimoHandler implements ICommandHandler<ExcluirEmprestimoCommand, void> {
  constructor(
    @Inject(EMPRESTIMO_WRITE_REPOSITORY)
    private readonly writeRepo: EmprestimoWriteRepository,
  ) {}

  async execute(command: ExcluirEmprestimoCommand): Promise<void> {
    const existente = await this.writeRepo.findById(command.id);
    if (!existente) {
      throw new NotFoundException('Empréstimo não encontrado para exclusão.');
    }
    await this.writeRepo.delete(command.id);
  }
}
