import { Emprestimo as PrismaEmprestimo } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { EmprestimoEntity } from '../../domain/entity/emprestimo.entity';
import { StatusEmprestimo } from '../../domain/value-objects/status-emprestimo.value-object';

/**
 * EmprestimoWriteMapper
 *
 * Tradutor exclusivo do lado de escrita (Commands) entre registro Prisma e EmprestimoEntity.
 */
export class EmprestimoWriteMapper {
  static toEntityFromPrisma(raw: PrismaEmprestimo): EmprestimoEntity {
    return EmprestimoEntity.restore({
      id: raw.id,
      tituloItem: raw.tituloItem,
      tipoItem: raw.tipoItem,
      usuarioNome: raw.usuarioNome,
      dataReserva: raw.dataReserva,
      dataLimiteRetirada: raw.dataLimiteRetirada,
      dataRetirada: raw.dataRetirada,
      dataPrevistaDevolucao: raw.dataPrevistaDevolucao,
      dataDevolucao: raw.dataDevolucao,
      status: StatusEmprestimo.create(raw.status),
      renovacoesCount: raw.renovacoesCount,
      temAvaria: raw.temAvaria,
      descricaoAvaria: raw.descricaoAvaria,
      diasAtraso: raw.diasAtraso ?? 0,
      valorMulta: raw.valorMulta ?? 0,
      createdAt: raw.createdAt,
      updateAt: raw.updatedAt,
    });
  }

  static toPrismaFromEntity(entity: EmprestimoEntity) {
    return {
      id: entity.props.id || randomUUID(),
      tituloItem: entity.props.tituloItem,
      tipoItem: entity.props.tipoItem,
      usuarioNome: entity.props.usuarioNome,
      dataReserva: entity.props.dataReserva,
      dataLimiteRetirada: entity.props.dataLimiteRetirada ?? null,
      dataRetirada: entity.props.dataRetirada ?? null,
      dataPrevistaDevolucao: entity.props.dataPrevistaDevolucao ?? null,
      dataDevolucao: entity.props.dataDevolucao ?? null,
      status: entity.props.status.getValue(),
      renovacoesCount: entity.props.renovacoesCount,
      temAvaria: entity.props.temAvaria,
      descricaoAvaria: entity.props.descricaoAvaria ?? null,
      diasAtraso: entity.props.diasAtraso ?? 0,
      valorMulta: entity.props.valorMulta ?? 0,
    };
  }
}
