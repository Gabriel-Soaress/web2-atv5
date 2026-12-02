import { CalculadoraMultaService } from '../domain/services/calculadora-multa.service';
import { StatusEmprestimoEnum } from '../domain/value-objects/status-emprestimo.value-object';
import { EmprestimoSummaryItemReadDto } from '../dtos/emprestimo-read.dto';

export interface EmprestimoProjectionRow {
  id: string;
  tituloItem: string;
  tipoItem: string;
  usuarioNome: string;
  dataReserva: Date;
  dataLimiteRetirada: Date | null;
  dataRetirada: Date | null;
  dataPrevistaDevolucao: Date | null;
  dataDevolucao: Date | null;
  status: string;
  renovacoesCount: number;
  temAvaria: boolean;
  descricaoAvaria: string | null;
  diasAtraso: number;
  valorMulta: number;
  _count: {
    historico: number;
  };
}

const STATUS_LABELS: Record<string, string> = {
  [StatusEmprestimoEnum.RESERVADO]: 'Reservado',
  [StatusEmprestimoEnum.RETIRADO]: 'Em Uso',
  [StatusEmprestimoEnum.ATRASADO]: 'Atrasado',
  [StatusEmprestimoEnum.DEVOLVIDO]: 'Devolvido',
  [StatusEmprestimoEnum.DEVOLVIDO_COM_MULTA]: 'Devolvido c/ Multa',
  [StatusEmprestimoEnum.EXPIRADO]: 'Expirado (Lazy)',
  [StatusEmprestimoEnum.CANCELADO]: 'Cancelado',
};

const ESTADOS_TERMINAIS = new Set<string>([
  StatusEmprestimoEnum.DEVOLVIDO,
  StatusEmprestimoEnum.DEVOLVIDO_COM_MULTA,
  StatusEmprestimoEnum.EXPIRADO,
  StatusEmprestimoEnum.CANCELADO,
]);

export const EMPRESTIMO_SUMMARY_SELECT = {
  id: true,
  tituloItem: true,
  tipoItem: true,
  usuarioNome: true,
  dataReserva: true,
  dataLimiteRetirada: true,
  dataRetirada: true,
  dataPrevistaDevolucao: true,
  dataDevolucao: true,
  status: true,
  renovacoesCount: true,
  temAvaria: true,
  descricaoAvaria: true,
  diasAtraso: true,
  valorMulta: true,
  _count: {
    select: {
      historico: true,
    },
  },
} as const;

/**
 * formatarMoedaBrl()
 *
 * Formata valores monetários no padrão brasileiro para exibição direta no Read Model.
 */
export function formatarMoedaBrl(valor: number): string {
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

/**
 * projetarEmprestimoSummary()
 *
 * Projeta uma linha de consulta Prisma em EmprestimoSummaryItemReadDto em memória,
 * sem disparar mutações nem efeitos colaterais no banco de dados.
 */
export function projetarEmprestimoSummary(
  row: EmprestimoProjectionRow,
  agora: Date = new Date(),
): EmprestimoSummaryItemReadDto {
  let statusProjetado = row.status;
  let diasAtraso = row.diasAtraso ?? 0;
  let valorMulta = row.valorMulta ?? 0;

  if (
    statusProjetado === StatusEmprestimoEnum.RESERVADO &&
    row.dataLimiteRetirada &&
    new Date(row.dataLimiteRetirada) < agora
  ) {
    statusProjetado = StatusEmprestimoEnum.EXPIRADO;
  } else if (
    statusProjetado === StatusEmprestimoEnum.RETIRADO &&
    row.dataPrevistaDevolucao &&
    new Date(row.dataPrevistaDevolucao) < agora
  ) {
    statusProjetado = StatusEmprestimoEnum.ATRASADO;
    const calculo = CalculadoraMultaService.calcular(row.dataPrevistaDevolucao, agora);
    diasAtraso = calculo.diasAtraso;
    valorMulta = calculo.valorMulta;
  }

  return {
    id: row.id,
    tituloItem: row.tituloItem,
    tipoItem: row.tipoItem,
    usuarioNome: row.usuarioNome,
    status: statusProjetado,
    statusLabel: STATUS_LABELS[statusProjetado] || statusProjetado,
    dataReserva: row.dataReserva,
    dataLimiteRetirada: row.dataLimiteRetirada,
    dataRetirada: row.dataRetirada,
    dataPrevistaDevolucao: row.dataPrevistaDevolucao,
    dataDevolucao: row.dataDevolucao,
    renovacoesCount: row.renovacoesCount,
    temAvaria: row.temAvaria,
    descricaoAvaria: row.descricaoAvaria,
    diasAtraso,
    valorMulta,
    valorMultaFormatado: formatarMoedaBrl(valorMulta),
    totalEventosHistorico: row._count.historico,
    podeRetirar: statusProjetado === StatusEmprestimoEnum.RESERVADO,
    podeCancelar: statusProjetado === StatusEmprestimoEnum.RESERVADO,
    podeDevolver:
      statusProjetado === StatusEmprestimoEnum.RETIRADO || statusProjetado === StatusEmprestimoEnum.ATRASADO,
    podeRenovar:
      statusProjetado === StatusEmprestimoEnum.RETIRADO || statusProjetado === StatusEmprestimoEnum.ATRASADO,
    podeEditar: !ESTADOS_TERMINAIS.has(statusProjetado),
  };
}
