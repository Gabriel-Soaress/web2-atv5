import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { EmprestimoDetailReadDto } from '../dtos/emprestimo-read.dto';
import { EMPRESTIMO_SUMMARY_SELECT, projetarEmprestimoSummary } from './emprestimo-projection.helper';
import { GetEmprestimoByIdQuery } from './get-emprestimo-by-id.query';

/**
 * GetEmprestimoByIdHandler
 *
 * QueryHandler livre de efeitos colaterais para leitura detalhada de um empréstimo
 * com trilha de auditoria já resolvida via join.
 */
@QueryHandler(GetEmprestimoByIdQuery)
export class GetEmprestimoByIdHandler implements IQueryHandler<GetEmprestimoByIdQuery, EmprestimoDetailReadDto> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetEmprestimoByIdQuery): Promise<EmprestimoDetailReadDto> {
    const row = await this.prisma.emprestimo.findUnique({
      where: { id: query.id },
      select: {
        ...EMPRESTIMO_SUMMARY_SELECT,
        historico: {
          orderBy: { timestamp: 'desc' },
          select: {
            id: true,
            emprestimoId: true,
            statusAnterior: true,
            novoStatus: true,
            autorAcao: true,
            justificativa: true,
            timestamp: true,
          },
        },
      },
    });

    if (!row) {
      throw new NotFoundException('Empréstimo não encontrado.');
    }

    const summary = projetarEmprestimoSummary(row);
    return {
      ...summary,
      historico: row.historico,
    };
  }
}
