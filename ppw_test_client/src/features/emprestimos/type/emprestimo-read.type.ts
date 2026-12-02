export interface HistoricoEmprestimoReadDto {
  id: string;
  emprestimoId: string;
  statusAnterior: string;
  novoStatus: string;
  autorAcao: string;
  justificativa?: string | null;
  timestamp: string | Date;
}

export interface EmprestimoSummaryItemReadDto {
  id: string;
  tituloItem: string;
  tipoItem: string;
  usuarioNome: string;
  status:
    | 'RESERVADO'
    | 'RETIRADO'
    | 'ATRASADO'
    | 'DEVOLVIDO'
    | 'DEVOLVIDO_COM_MULTA'
    | 'EXPIRADO'
    | 'CANCELADO'
    | string;
  statusLabel: string;
  dataReserva: string | Date;
  dataLimiteRetirada: string | Date | null;
  dataRetirada: string | Date | null;
  dataPrevistaDevolucao: string | Date | null;
  dataDevolucao: string | Date | null;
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

export const EMPTY_EMPRESTIMOS_SUMMARY: ListEmprestimosSummaryReadDto = {
  items: [],
  resumo: {
    total: 0,
    reservados: 0,
    ativos: 0,
    atrasados: 0,
    finalizados: 0,
    totalMultas: 0,
    totalMultasFormatado: 'R$ 0,00',
  },
};
