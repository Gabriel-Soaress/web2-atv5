import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { StatusEmprestimoEnum } from '../domain/value-objects/status-emprestimo.value-object';
import { ListEmprestimosSummaryReadDto } from '../dtos/emprestimo-read.dto';
import {
  EMPRESTIMO_SUMMARY_SELECT,
  formatarMoedaBrl,
  projetarEmprestimoSummary,
} from './emprestimo-projection.helper';
import { ListEmprestimosSummaryQuery } from './list-emprestimos-summary.query';

/**
 * ListEmprestimosSummaryHandler
 *
 * QueryHandler estritamente livre de efeitos colaterais (side-effect free).
 * Consulta projeções otimizadas com _count de histórico e calcula contadores agregados
 * exclusivamente em memória para o painel do Next.js.
 */
@QueryHandler(ListEmprestimosSummaryQuery)
export class ListEmprestimosSummaryHandler
  implements IQueryHandler<ListEmprestimosSummaryQuery, ListEmprestimosSummaryReadDto>
{
  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<ListEmprestimosSummaryReadDto> {
    const agora = new Date();
    const rows = await this.prisma.emprestimo.findMany({
      orderBy: { dataReserva: 'desc' },
      select: EMPRESTIMO_SUMMARY_SELECT,
    });

    const items = rows.map((row) => projetarEmprestimoSummary(row, agora));

    let reservados = 0;
    let ativos = 0;
    let atrasados = 0;
    let finalizados = 0;
    let totalMultas = 0;

    for (const item of items) {
      if (item.status === StatusEmprestimoEnum.RESERVADO) reservados += 1;
      else if (item.status === StatusEmprestimoEnum.RETIRADO) ativos += 1;
      else if (item.status === StatusEmprestimoEnum.ATRASADO) atrasados += 1;
      else finalizados += 1;

      totalMultas += Number(item.valorMulta) || 0;
    }

    return {
      items,
      resumo: {
        total: items.length,
        reservados,
        ativos,
        atrasados,
        finalizados,
        totalMultas: Math.round(totalMultas * 100) / 100,
        totalMultasFormatado: formatarMoedaBrl(totalMultas),
      },
    };
  }
}
