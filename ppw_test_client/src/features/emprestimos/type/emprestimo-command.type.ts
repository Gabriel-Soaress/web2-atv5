export interface CriarReservaPayload {
  tituloItem: string;
  tipoItem: string;
  usuarioNome: string;
}

export interface CorrigirDadosEmprestimoPayload {
  tituloItem: string;
  tipoItem: string;
  usuarioNome: string;
}

export interface RegistrarDevolucaoPayload {
  temAvaria: boolean;
  descricaoAvaria?: string;
}

export interface CommandActionResult {
  success: boolean;
  id?: string;
  message?: string;
  errors?: Record<string, string[] | string>;
}
