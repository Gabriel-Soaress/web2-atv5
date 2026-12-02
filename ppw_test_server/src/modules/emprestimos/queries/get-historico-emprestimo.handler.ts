import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { HistoricoEmprestimoReadDto } from '../dtos/emprestimo-read.dto';
import { GetHistoricoEmprestimoQuery } from './get-historico-emprestimo.query';

/**
 * GetHistoricoEmprestimoHandler
 *
 * QueryHandler puro e sem efeitos colaterais para projeção cronológica da trilha de auditoria.
 */
@QueryHandler(GetHistoricoEmprestimoQuery)
export class GetHistoricoEmprestimoHandler
  implements IQueryHandler<GetHistoricoEmprestimoQuery, HistoricoEmprestimoReadDto[]>
{
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetHistoricoEmprestimoQuery): Promise<HistoricoEmprestimoReadDto[]> {
    return this.prisma.historicoEmprestimo.findMany({
      where: { emprestimoId: query.emprestimoId },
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
    });
  }
}
