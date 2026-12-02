'use server';

import { revalidatePath } from 'next/cache';
import {
  CommandActionResult,
  CorrigirDadosEmprestimoPayload,
  CriarReservaPayload,
  RegistrarDevolucaoPayload,
} from '../type/emprestimo-command.type';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/emprestimos';

async function dispatchCommand(
  endpoint: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  successMessage: string,
  fallbackError: string,
  body?: unknown,
): Promise<CommandActionResult> {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (response.status === 204) {
      revalidatePath('/emprestimos');
      revalidatePath('/');
      return { success: true, message: successMessage };
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        message: Array.isArray(data.message) ? data.message.join(', ') : data.message || fallbackError,
        errors: data.errors,
      };
    }

    revalidatePath('/emprestimos');
    revalidatePath('/');

    return {
      success: true,
      id: typeof data?.id === 'string' ? data.id : undefined,
      message: successMessage,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Erro ao conectar ao servidor.',
    };
  }
}

export async function criarReservaCommand(payload: CriarReservaPayload): Promise<CommandActionResult> {
  return dispatchCommand(
    '/reservar',
    'POST',
    'Reserva cadastrada com sucesso!',
    'Erro ao cadastrar reserva.',
    payload,
  );
}

export async function corrigirDadosEmprestimoCommand(
  id: string,
  payload: CorrigirDadosEmprestimoPayload,
): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}`,
    'PUT',
    'Dados cadastrais atualizados com sucesso!',
    'Erro ao atualizar dados cadastrais.',
    payload,
  );
}

export async function excluirEmprestimoCommand(id: string): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}`,
    'DELETE',
    'Empréstimo excluído com sucesso!',
    'Erro ao excluir empréstimo.',
  );
}

export async function registrarRetiradaCommand(id: string): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}/retirar`,
    'POST',
    'Retirada registrada com sucesso! Prazo de 7 dias adicionado.',
    'Erro ao registrar retirada.',
  );
}

export async function renovarPrazoCommand(id: string): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}/renovar`,
    'POST',
    'Prazo renovado por mais 7 dias!',
    'Erro ao renovar prazo.',
  );
}

export async function registrarDevolucaoCommand(
  id: string,
  payload: RegistrarDevolucaoPayload,
): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}/devolver`,
    'POST',
    'Devolução registrada com sucesso!',
    'Erro ao registrar devolução.',
    payload,
  );
}

export async function cancelarReservaCommand(id: string): Promise<CommandActionResult> {
  return dispatchCommand(
    `/${id}/cancelar`,
    'POST',
    'Reserva cancelada com sucesso!',
    'Erro ao cancelar reserva.',
  );
}
