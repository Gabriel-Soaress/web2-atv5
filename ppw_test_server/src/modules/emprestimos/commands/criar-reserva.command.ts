export class CriarReservaCommand {
  constructor(
    public readonly tituloItem: string,
    public readonly tipoItem: string,
    public readonly usuarioNome: string,
    public readonly id?: string,
  ) {}
}
