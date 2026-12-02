import { HttpException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { EmprestimoEntity } from '../domain/entity/emprestimo.entity';
import { AuditOptions, EmprestimoWriteRepository } from '../domain/ports/emprestimo.write.repository';
import { CommandIdResponseDto } from '../dtos/emprestimo-command.dto';

/**
 * tratarErroDominio()
 *
 * Converte erros puros de domínio em HTTP 422 preservando exceções HTTP explícitas (ex: FSM).
 */
export function tratarErroDominio(err: unknown): never {
  if (err instanceof HttpException) {
    throw err;
  }
  const message = err instanceof Error ? err.message : 'Erro de validação de domínio.';
  throw new UnprocessableEntityException(message);
}

/**
 * executarMutacaoEmprestimo()
 *
 * Orquestra o carregamento da entidade no lado de escrita, aplicação da regra de domínio,
 * persistência transacional ACID com auditoria e retorno restrito do identificador afetado.
 */
export async function executarMutacaoEmprestimo(
  writeRepo: EmprestimoWriteRepository,
  id: string,
  aplicarRegra: (emprestimo: EmprestimoEntity) => void,
  gerarAuditoria: (emprestimo: EmprestimoEntity) => AuditOptions,
): Promise<CommandIdResponseDto> {
  const emprestimo = await writeRepo.findById(id);
  if (!emprestimo) {
    throw new NotFoundException('Empréstimo não encontrado.');
  }

  try {
    aplicarRegra(emprestimo);
  } catch (err) {
    tratarErroDominio(err);
  }

  const updatedId = await writeRepo.update(emprestimo, gerarAuditoria(emprestimo));
  return new CommandIdResponseDto(updatedId);
}
