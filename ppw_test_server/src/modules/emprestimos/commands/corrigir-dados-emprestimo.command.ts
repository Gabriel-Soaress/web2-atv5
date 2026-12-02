export class CorrigirDadosEmprestimoCommand {
  constructor(
    public readonly id: string,
    public readonly tituloItem: string,
    public readonly tipoItem: string,
    public readonly usuarioNome: string,
  ) {}
}
