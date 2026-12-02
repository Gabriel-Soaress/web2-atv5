import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CancelarReservaCommand } from '../commands/cancelar-reserva.command';
import { CorrigirDadosEmprestimoCommand } from '../commands/corrigir-dados-emprestimo.command';
import { CriarReservaCommand } from '../commands/criar-reserva.command';
import { ExcluirEmprestimoCommand } from '../commands/excluir-emprestimo.command';
import { MarcarEmprestimoAtrasadoCommand } from '../commands/marcar-emprestimo-atrasado.command';
import { RegistrarDevolucaoCommand } from '../commands/registrar-devolucao.command';
import { RegistrarRetiradaCommand } from '../commands/registrar-retirada.command';
import { RenovarPrazoEmprestimoCommand } from '../commands/renovar-prazo-emprestimo.command';
import {
  CommandIdResponseDto,
  CorrigirDadosEmprestimoDto,
  CriarReservaDto,
  RegistrarDevolucaoDto,
} from '../dtos/emprestimo-command.dto';
import {
  EmprestimoDetailReadDto,
  HistoricoEmprestimoReadDto,
  ListEmprestimosSummaryReadDto,
} from '../dtos/emprestimo-read.dto';
import { GetEmprestimoByIdQuery } from '../queries/get-emprestimo-by-id.query';
import { GetHistoricoEmprestimoQuery } from '../queries/get-historico-emprestimo.query';
import { ListEmprestimosSummaryQuery } from '../queries/list-emprestimos-summary.query';

/**
 * EmprestimosController
 *
 * Controlador HTTP REST desacoplado via CQRS: despacha leituras pelo QueryBus (Read Models)
 * e mutações pelo CommandBus (retornando apenas { id } ou void).
 */
@Controller('emprestimos')
export class EmprestimosController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  async listar(): Promise<ListEmprestimosSummaryReadDto> {
    return this.queryBus.execute(new ListEmprestimosSummaryQuery());
  }

  @Get(':id/historico')
  async obterHistorico(@Param('id') id: string): Promise<HistoricoEmprestimoReadDto[]> {
    return this.queryBus.execute(new GetHistoricoEmprestimoQuery(id));
  }

  @Get(':id')
  async obterPorId(@Param('id') id: string): Promise<EmprestimoDetailReadDto> {
    return this.queryBus.execute(new GetEmprestimoByIdQuery(id));
  }

  @Post('reservar')
  async reservar(@Body() dto: CriarReservaDto): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new CriarReservaCommand(dto.tituloItem, dto.tipoItem, dto.usuarioNome, dto.id));
  }

  @Post()
  async criar(@Body() dto: CriarReservaDto): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new CriarReservaCommand(dto.tituloItem, dto.tipoItem, dto.usuarioNome, dto.id));
  }

  @Put(':id')
  async corrigirDados(
    @Param('id') id: string,
    @Body() dto: CorrigirDadosEmprestimoDto,
  ): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(
      new CorrigirDadosEmprestimoCommand(id, dto.tituloItem, dto.tipoItem, dto.usuarioNome),
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async excluir(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new ExcluirEmprestimoCommand(id));
  }

  @Post(':id/retirar')
  async retirarPost(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RegistrarRetiradaCommand(id));
  }

  @Patch(':id/retirar')
  async retirarPatch(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RegistrarRetiradaCommand(id));
  }

  @Post(':id/renovar')
  async renovarPost(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RenovarPrazoEmprestimoCommand(id));
  }

  @Patch(':id/renovar')
  async renovarPatch(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RenovarPrazoEmprestimoCommand(id));
  }

  @Post(':id/devolver')
  async devolverPost(@Param('id') id: string, @Body() dto: RegistrarDevolucaoDto): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RegistrarDevolucaoCommand(id, dto.temAvaria, dto.descricaoAvaria));
  }

  @Patch(':id/devolver')
  async devolverPatch(@Param('id') id: string, @Body() dto: RegistrarDevolucaoDto): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new RegistrarDevolucaoCommand(id, dto.temAvaria, dto.descricaoAvaria));
  }

  @Post(':id/cancelar')
  async cancelarPost(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new CancelarReservaCommand(id));
  }

  @Patch(':id/cancelar')
  async cancelarPatch(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new CancelarReservaCommand(id));
  }

  @Post(':id/marcar-atrasado')
  async marcarAtrasadoPost(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new MarcarEmprestimoAtrasadoCommand(id));
  }

  @Patch(':id/marcar-atrasado')
  async marcarAtrasadoPatch(@Param('id') id: string): Promise<CommandIdResponseDto> {
    return this.commandBus.execute(new MarcarEmprestimoAtrasadoCommand(id));
  }
}
