import { EmprestimoEntity } from '../entity/emprestimo.entity';

export const EMPRESTIMO_WRITE_REPOSITORY = 'EMPRESTIMO_WRITE_REPOSITORY';

export interface AuditOptions {
  autorAcao?: string;
  justificativa?: string;
}

export interface StatusBloqueioUsuario {
  bloqueado: boolean;
  motivo?: string;
  emprestimosPendentes?: string[];
}

/**
 * EmprestimoWriteRepository
 *
 * Porta exclusiva do lado de escrita (Commands) no padrão CQRS.
 * Operações de criação e atualização retornam apenas o ID do recurso afetado.
 */
export interface EmprestimoWriteRepository {
  findById(id: string): Promise<EmprestimoEntity | null>;
  verificarBloqueioUsuario(usuarioNome: string): Promise<StatusBloqueioUsuario>;
  verificarDisponibilidadeItem(tituloItem: string): Promise<boolean>;
  create(emprestimo: EmprestimoEntity, options?: AuditOptions): Promise<string>;
  update(emprestimo: EmprestimoEntity, options?: AuditOptions): Promise<string>;
  delete(id: string): Promise<void>;
  processarExpiracoesLazy(): Promise<number>;
}
