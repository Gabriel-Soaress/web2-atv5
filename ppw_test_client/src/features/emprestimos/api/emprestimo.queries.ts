'use server';

import {
  EMPTY_EMPRESTIMOS_SUMMARY,
  EmprestimoDetailReadDto,
  HistoricoEmprestimoReadDto,
  ListEmprestimosSummaryReadDto,
} from '../type/emprestimo-read.type';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/emprestimos';

/**
 * listEmprestimosSummaryQuery()
 *
 * Server Action exclusiva de leitura (Query CQRS): obtém a projeção resumida da lista e métricas já agregadas.
 */
export async function listEmprestimosSummaryQuery(): Promise<ListEmprestimosSummaryReadDto> {
  try {
    const response = await fetch(API_URL, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return EMPTY_EMPRESTIMOS_SUMMARY;
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.items) || !data.resumo) {
      return EMPTY_EMPRESTIMOS_SUMMARY;
    }

    return data as ListEmprestimosSummaryReadDto;
  } catch (error) {
    console.error('Erro ao consultar projeção de empréstimos:', error);
    return EMPTY_EMPRESTIMOS_SUMMARY;
  }
}

/**
 * getEmprestimoByIdQuery()
 *
 * Server Action exclusiva de leitura (Query CQRS): obtém detalhes projetados e trilha de auditoria por ID.
 */
export async function getEmprestimoByIdQuery(id: string): Promise<EmprestimoDetailReadDto | null> {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as EmprestimoDetailReadDto;
  } catch (error) {
    console.error('Erro ao consultar detalhes do empréstimo:', error);
    return null;
  }
}

/**
 * getHistoricoEmprestimoQuery()
 *
 * Server Action exclusiva de leitura (Query CQRS): consulta o Audit Log de um empréstimo.
 */
export async function getHistoricoEmprestimoQuery(id: string): Promise<HistoricoEmprestimoReadDto[]> {
  try {
    const response = await fetch(`${API_URL}/${id}/historico`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return [];
    }

    return (await response.json()) as HistoricoEmprestimoReadDto[];
  } catch (error) {
    console.error('Erro ao buscar histórico do empréstimo:', error);
    return [];
  }
}
