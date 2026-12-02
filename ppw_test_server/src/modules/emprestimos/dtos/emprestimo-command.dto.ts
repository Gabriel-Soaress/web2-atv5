export class CriarReservaDto {
  id?: string;
  tituloItem!: string;
  tipoItem!: string;
  usuarioNome!: string;
}

export class CorrigirDadosEmprestimoDto {
  tituloItem!: string;
  tipoItem!: string;
  usuarioNome!: string;
}

export class RegistrarDevolucaoDto {
  temAvaria!: boolean;
  descricaoAvaria?: string;
}

/**
 * CommandIdResponseDto
 *
 * Contrato de retorno restrito dos Commands: retorna exclusivamente o ID do recurso afetado.
 */
export class CommandIdResponseDto {
  id!: string;

  constructor(id: string) {
    this.id = id;
  }
}
