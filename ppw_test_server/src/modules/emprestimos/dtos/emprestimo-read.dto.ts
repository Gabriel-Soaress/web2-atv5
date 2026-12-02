export interface HistoricoEmprestimoReadDto {
  id: string;
  emprestimoId: string;
  statusAnterior: string;
  novoStatus: string;
  autorAcao: string;
  justificativa?: string | null;
  timestamp: Date;
}

/**
 * EmprestimoSummaryItemReadDto
 *
 * Modelo de projeção (Read Model) moldado para exibição direta na tabela do Next.js,
 * já trazendo campos formatados, total de histórico resolvido via join/_count e flags de ação.
 */
export interface EmprestimoSummaryItemReadDto {
  id: string;
  tituloItem: string;
  tipoItem: string;
  usuarioNome: string;
  status: string;
  statusLabel: string;
  dataReserva: Date;
  dataLimiteRetirada: Date | null;
  dataRetirada: Date | null;
  dataPrevistaDevolucao: Date | null;
  dataDevolucao: Date | null;
  renovacoesCount: number;
  temAvaria: boolean;
  descricaoAvaria: string | null;
  diasAtraso: number;
  valorMulta: number;
  valorMultaFormatado: string;
  totalEventosHistorico: number;
  podeRetirar: boolean;
  podeRenovar: boolean;
  podeDevolver: boolean;
  podeCancelar: boolean;
  podeEditar: boolean;
}

export interface EmprestimosResumoMetricsDto {
  total: number;
  reservados: number;
  ativos: number;
  atrasados: number;
  finalizados: number;
  totalMultas: number;
  totalMultasFormatado: string;
}

export interface ListEmprestimosSummaryReadDto {
  items: EmprestimoSummaryItemReadDto[];
  resumo: EmprestimosResumoMetricsDto;
}

export interface EmprestimoDetailReadDto extends EmprestimoSummaryItemReadDto {
  historico: HistoricoEmprestimoReadDto[];
}
