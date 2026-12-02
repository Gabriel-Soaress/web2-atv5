export class RegistrarDevolucaoCommand {
  constructor(
    public readonly id: string,
    public readonly temAvaria: boolean,
    public readonly descricaoAvaria?: string,
  ) {}
}
