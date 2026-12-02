'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  AlertTriangle,
  BookCheck,
  BookOpen,
  Clock,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cancelarReservaCommand,
  registrarRetiradaCommand,
  renovarPrazoCommand,
} from '../api/emprestimo.commands';
import { listEmprestimosSummaryQuery } from '../api/emprestimo.queries';
import {
  EMPTY_EMPRESTIMOS_SUMMARY,
  EmprestimoSummaryItemReadDto,
  ListEmprestimosSummaryReadDto,
} from '../type/emprestimo-read.type';
import { EmprestimoDeleteDialog } from './emprestimoDeleteDialog';
import { EmprestimoDevolverDialog } from './emprestimoDevolverDialog';
import { EmprestimoFormDialog } from './emprestimoFormDialog';
import { EmprestimoHistoricoDialog } from './EmprestimoHistoricoDialog';
import { getEmprestimoColumns } from './emprestimos-columns';
import styles from './emprestimos.module.css';

interface EmprestimosTableProps {
  initialSummary?: ListEmprestimosSummaryReadDto;
}

type StatusFilterTab = 'ALL' | 'RESERVADO' | 'ATIVOS' | 'ATRASADO' | 'FINALIZADO';

export function EmprestimosTable({
  initialSummary = EMPTY_EMPRESTIMOS_SUMMARY,
}: EmprestimosTableProps) {
  const [summary, setSummary] = useState<ListEmprestimosSummaryReadDto>(initialSummary);
  const [globalFilter, setGlobalFilter] = useState('');
  const [activeTab, setActiveTab] = useState<StatusFilterTab>('ALL');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EmprestimoSummaryItemReadDto | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<EmprestimoSummaryItemReadDto | null>(null);

  const [isDevolverOpen, setIsDevolverOpen] = useState(false);
  const [devolvendoItem, setDevolvendoItem] = useState<EmprestimoSummaryItemReadDto | null>(null);

  const [isHistoricoOpen, setIsHistoricoOpen] = useState(false);
  const [historicoItem, setHistoricoItem] = useState<EmprestimoSummaryItemReadDto | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const projection = await listEmprestimosSummaryQuery();
      setSummary(projection);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const { items, resumo } = summary;

  const filteredData = useMemo(() => {
    if (activeTab === 'ALL') return items;
    if (activeTab === 'RESERVADO') return items.filter((d) => d.status === 'RESERVADO');
    if (activeTab === 'ATIVOS') return items.filter((d) => d.status === 'RETIRADO');
    if (activeTab === 'ATRASADO') return items.filter((d) => d.status === 'ATRASADO');
    if (activeTab === 'FINALIZADO') {
      return items.filter(
        (d) =>
          d.status === 'DEVOLVIDO' ||
          d.status === 'DEVOLVIDO_COM_MULTA' ||
          d.status === 'EXPIRADO' ||
          d.status === 'CANCELADO',
      );
    }
    return items;
  }, [items, activeTab]);

  const handleOpenCreate = useCallback(() => {
    setEditingItem(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: EmprestimoSummaryItemReadDto) => {
    setEditingItem(item);
    setIsFormOpen(true);
  }, []);

  const handleOpenDelete = useCallback((item: EmprestimoSummaryItemReadDto) => {
    setDeletingItem(item);
    setIsDeleteOpen(true);
  }, []);

  const handleOpenDevolver = useCallback((item: EmprestimoSummaryItemReadDto) => {
    setDevolvendoItem(item);
    setIsDevolverOpen(true);
  }, []);

  const handleOpenHistorico = useCallback((item: EmprestimoSummaryItemReadDto) => {
    setHistoricoItem(item);
    setIsHistoricoOpen(true);
  }, []);

  const handleRetirar = useCallback(
    async (id: string) => {
      const res = await registrarRetiradaCommand(id);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Retirada registrada com sucesso!' });
        await loadData();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Erro ao registrar retirada.' });
      }
    },
    [loadData],
  );

  const handleRenovar = useCallback(
    async (id: string) => {
      const res = await renovarPrazoCommand(id);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Prazo renovado com sucesso!' });
        await loadData();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Erro ao renovar prazo.' });
      }
    },
    [loadData],
  );

  const handleCancelar = useCallback(
    async (id: string) => {
      const res = await cancelarReservaCommand(id);
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Reserva cancelada com sucesso!' });
        await loadData();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Erro ao cancelar reserva.' });
      }
    },
    [loadData],
  );

  const columns = useMemo<ColumnDef<EmprestimoSummaryItemReadDto>[]>(
    () =>
      getEmprestimoColumns({
        onEdit: handleOpenEdit,
        onDelete: handleOpenDelete,
        onRetirar: handleRetirar,
        onRenovar: handleRenovar,
        onDevolver: handleOpenDevolver,
        onCancelar: handleCancelar,
        onHistorico: handleOpenHistorico,
      }),
    [
      handleOpenEdit,
      handleOpenDelete,
      handleRetirar,
      handleRenovar,
      handleOpenDevolver,
      handleCancelar,
      handleOpenHistorico,
    ],
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className={styles.wrapper}>
      {/* 1. Grade de Métricas (projetadas no servidor via Query CQRS) */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span>Reservas</span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <div className={styles.metricValue}>{resumo.reservados}</div>
          <div className={styles.metricSubtext}>Aguardando retirada</div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span>Em Aberto</span>
            <BookOpen size={16} className="text-blue-500" />
          </div>
          <div className={styles.metricValue}>{resumo.ativos}</div>
          <div className={styles.metricSubtext}>Empréstimos em uso</div>
        </div>

        <div
          className={`${styles.metricCard} ${
            resumo.atrasados > 0 ? styles.metricCardAlert : ''
          }`}
        >
          <div className={styles.metricHeader}>
            <span>Atrasados</span>
            <AlertTriangle
              size={16}
              className={resumo.atrasados > 0 ? 'text-red-600' : 'text-slate-400'}
            />
          </div>
          <div className={styles.metricValue}>{resumo.atrasados}</div>
          <div className={styles.metricSubtext}>
            {resumo.totalMultas > 0
              ? `Multas: ${resumo.totalMultasFormatado}`
              : 'Nenhum atraso'}
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span>Finalizados</span>
            <BookCheck size={16} className="text-emerald-500" />
          </div>
          <div className={styles.metricValue}>{resumo.finalizados}</div>
          <div className={styles.metricSubtext}>Devolvidos / Expirados</div>
        </div>
      </div>

      {/* 2. Feedback de Operações e Bloqueios FSM */}
      {feedback && (
        <Alert
          variant={feedback.type === 'error' ? 'destructive' : 'default'}
          className={
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-950'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }
        >
          {feedback.type === 'error' ? (
            <ShieldAlert className="h-4 w-4 text-red-600" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          )}
          <AlertTitle className="text-xs font-semibold">
            {feedback.type === 'error' ? 'Bloqueio de Regra de Negócio (FSM)' : 'Sucesso'}
          </AlertTitle>
          <AlertDescription className="text-xs">{feedback.message}</AlertDescription>
        </Alert>
      )}

      {/* 3. Barra de Filtros, Pesquisa e Ações */}
      <div className={styles.toolbar}>
        <div className={styles.filterTabs}>
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`${styles.filterTabBtn} ${
              activeTab === 'ALL' ? styles.filterTabBtnActive : ''
            }`}
          >
            <span>Todos</span>
            <span className={styles.tabBadge}>{resumo.total}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('RESERVADO')}
            className={`${styles.filterTabBtn} ${
              activeTab === 'RESERVADO' ? styles.filterTabBtnActive : ''
            }`}
          >
            <span>Reservados</span>
            <span className={styles.tabBadge}>{resumo.reservados}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ATIVOS')}
            className={`${styles.filterTabBtn} ${
              activeTab === 'ATIVOS' ? styles.filterTabBtnActive : ''
            }`}
          >
            <span>Em Aberto</span>
            <span className={styles.tabBadge}>{resumo.ativos}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ATRASADO')}
            className={`${styles.filterTabBtn} ${
              activeTab === 'ATRASADO' ? styles.filterTabBtnActive : ''
            }`}
          >
            <span>Atrasados</span>
            <span className={styles.tabBadge}>{resumo.atrasados}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('FINALIZADO')}
            className={`${styles.filterTabBtn} ${
              activeTab === 'FINALIZADO' ? styles.filterTabBtnActive : ''
            }`}
          >
            <span>Finalizados</span>
            <span className={styles.tabBadge}>{resumo.finalizados}</span>
          </button>
        </div>

        <div className={styles.toolbarRight}>
          <div className={styles.searchBox}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Buscar livro, usuário..."
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className={styles.btnOutline}
            title="Atualizar dados"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className={styles.btnPrimary}
          >
            <PlusCircle size={14} />
            <span>Novo Registro</span>
          </button>
        </div>
      </div>

      {/* 4. Tabela com Larguras Fixas Sem Scroll Horizontal */}
      <div className={styles.tableCard}>
        <table className={styles.customTable}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  let colClass = styles.colItem;
                  if (header.id === 'status') colClass = styles.colStatus;
                  if (header.id === 'datas') colClass = styles.colPrazos;
                  if (header.id === 'actions') colClass = styles.colAcoes;

                  return (
                    <th key={header.id} className={colClass}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => {
                    let colClass = styles.colItem;
                    if (cell.column.id === 'status') colClass = styles.colStatus;
                    if (cell.column.id === 'datas') colClass = styles.colPrazos;
                    if (cell.column.id === 'actions') colClass = styles.colAcoes;

                    return (
                      <td key={cell.id} className={colClass}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className={styles.emptyState}>
                  <div className={styles.emptyStateTitle}>
                    Nenhum empréstimo encontrado
                  </div>
                  <div className="text-xs text-slate-500">
                    {globalFilter
                      ? 'Nenhum resultado corresponde à sua pesquisa.'
                      : 'Não há itens nesta categoria.'}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Dialogs */}
      <EmprestimoFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        emprestimoToEdit={editingItem}
        onSuccess={() => {
          setFeedback({
            type: 'success',
            message: editingItem
              ? 'Empréstimo alterado com sucesso!'
              : 'Empréstimo/Reserva incluído com sucesso!',
          });
          loadData();
        }}
      />

      <EmprestimoDeleteDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        emprestimoToDelete={deletingItem}
        onSuccess={() => {
          setFeedback({ type: 'success', message: 'Empréstimo excluído com sucesso!' });
          loadData();
        }}
      />

      <EmprestimoDevolverDialog
        isOpen={isDevolverOpen}
        onOpenChange={setIsDevolverOpen}
        emprestimoToReturn={devolvendoItem}
        onSuccess={() => {
          setFeedback({ type: 'success', message: 'Devolução registrada com sucesso!' });
          loadData();
        }}
      />

      <EmprestimoHistoricoDialog
        isOpen={isHistoricoOpen}
        onOpenChange={setIsHistoricoOpen}
        emprestimo={historicoItem}
      />
    </div>
  );
}
