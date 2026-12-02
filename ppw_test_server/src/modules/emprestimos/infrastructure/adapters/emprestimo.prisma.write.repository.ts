import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { EmprestimoEntity } from '../../domain/entity/emprestimo.entity';
import {
  AuditOptions,
  EmprestimoWriteRepository,
  StatusBloqueioUsuario,
} from '../../domain/ports/emprestimo.write.repository';
import { StatusEmprestimoEnum } from '../../domain/value-objects/status-emprestimo.value-object';
import { EmprestimoWriteMapper } from '../mappers/emprestimo-write.mapper';

/**
 * EmprestimoPrismaWriteRepository
 *
 * Adaptador de escrita (Write Store no CQRS) utilizando Prisma ORM e transações ACID.
 * Persiste mutações de domínio e registra atomicamente a trilha de auditoria.
 */
@Injectable()
export class EmprestimoPrismaWriteRepository implements EmprestimoWriteRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<EmprestimoEntity | null> {
    const raw = await this.prisma.emprestimo.findUnique({
      where: { id },
    });
    if (!raw) return null;
    return EmprestimoWriteMapper.toEntityFromPrisma(raw);
  }

  async verificarBloqueioUsuario(usuarioNome: string): Promise<StatusBloqueioUsuario> {
    const agora = new Date();
    const pendencias = await this.prisma.emprestimo.findMany({
      where: {
        usuarioNome: {
          equals: usuarioNome.trim(),
        },
        OR: [
          { status: StatusEmprestimoEnum.ATRASADO },
          {
            status: StatusEmprestimoEnum.RETIRADO,
            dataPrevistaDevolucao: {
              lt: agora,
            },
          },
        ],
      },
      select: {
        id: true,
        tituloItem: true,
        dataPrevistaDevolucao: true,
      },
    });

    if (pendencias.length > 0) {
      const itens = pendencias.map((p) => p.tituloItem).join(', ');
      return {
        bloqueado: true,
        motivo: `Usuário '${usuarioNome}' possui ${pendencias.length} item(ns) em atraso pendente(s): [${itens}]. Novas reservas bloqueadas até a devolução e regularização.`,
        emprestimosPendentes: pendencias.map((p) => p.id),
      };
    }

    return { bloqueado: false };
  }

  async verificarDisponibilidadeItem(tituloItem: string): Promise<boolean> {
    const ativo = await this.prisma.emprestimo.findFirst({
      where: {
        tituloItem: {
          equals: tituloItem.trim(),
        },
        status: {
          in: [StatusEmprestimoEnum.RESERVADO, StatusEmprestimoEnum.RETIRADO, StatusEmprestimoEnum.ATRASADO],
        },
      },
      select: { id: true },
    });

    return !ativo;
  }

  async create(emprestimo: EmprestimoEntity, options?: AuditOptions): Promise<string> {
    const data = EmprestimoWriteMapper.toPrismaFromEntity(emprestimo);

    return await this.prisma.$transaction(async (tx) => {
      const created = await tx.emprestimo.create({ data });

      await tx.historicoEmprestimo.create({
        data: {
          emprestimoId: created.id,
          statusAnterior: 'NENHUM',
          novoStatus: created.status,
          autorAcao: options?.autorAcao || created.usuarioNome || 'SISTEMA',
          justificativa: options?.justificativa || 'Criação inicial da reserva',
        },
      });

      return created.id;
    });
  }

  async update(emprestimo: EmprestimoEntity, options?: AuditOptions): Promise<string> {
    const data = EmprestimoWriteMapper.toPrismaFromEntity(emprestimo);

    return await this.prisma.$transaction(async (tx) => {
      const registroAtual = await tx.emprestimo.findUnique({
        where: { id: emprestimo.props.id },
      });

      const updated = await tx.emprestimo.update({
        where: { id: emprestimo.props.id },
        data,
      });

      if (registroAtual && (registroAtual.status !== updated.status || options?.justificativa)) {
        await tx.historicoEmprestimo.create({
          data: {
            emprestimoId: updated.id,
            statusAnterior: registroAtual.status,
            novoStatus: updated.status,
            autorAcao: options?.autorAcao || updated.usuarioNome || 'SISTEMA',
            justificativa:
              options?.justificativa || `Transição de estado de ${registroAtual.status} para ${updated.status}`,
          },
        });
      }

      return updated.id;
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.emprestimo.delete({
      where: { id },
    });
  }

  async processarExpiracoesLazy(): Promise<number> {
    const agora = new Date();

    return await this.prisma.$transaction(async (tx) => {
      const reservasVencidas = await tx.emprestimo.findMany({
        where: {
          status: StatusEmprestimoEnum.RESERVADO,
          dataLimiteRetirada: {
            lt: agora,
            not: null,
          },
        },
      });

      if (reservasVencidas.length === 0) {
        return 0;
      }

      for (const item of reservasVencidas) {
        await tx.emprestimo.update({
          where: { id: item.id },
          data: { status: StatusEmprestimoEnum.EXPIRADO },
        });

        await tx.historicoEmprestimo.create({
          data: {
            emprestimoId: item.id,
            statusAnterior: StatusEmprestimoEnum.RESERVADO,
            novoStatus: StatusEmprestimoEnum.EXPIRADO,
            autorAcao: 'SISTEMA_LAZY_EVALUATION',
            justificativa: `Reserva expirada automaticamente por atingir o prazo limite de retirada (${new Date(
              item.dataLimiteRetirada!,
            ).toLocaleString('pt-BR')}) - Padrão Lazy Evaluation.`,
          },
        });
      }

      return reservasVencidas.length;
    });
  }
}
