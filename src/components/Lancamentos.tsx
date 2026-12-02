/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, 
  Truck, 
  User, 
  MapPin, 
  Scale, 
  FileText, 
  Info, 
  Trash2, 
  Check, 
  ArrowLeftRight,
  ClipboardList,
  Clock,
  Lock,
  Building,
  Printer
} from 'lucide-react';
import { LancamentoConsolidado, DadosEntrada, DadosSaida, DadosEntidadeGeradora, UsuarioAutenticado, PermissoesPerfil, Motorista } from '../types';
import { RECEPTOR_PADRAO, PARAMETROS_FINANCEIROS_PADRAO } from '../initialData';

interface LancamentosProps {
  lancamentos: LancamentoConsolidado[];
  geradores: DadosEntidadeGeradora[];
  motoristas: Motorista[];
  onAddLancamento: (novo: LancamentoConsolidado) => void;
  onUpdateStatus: (id: string, status: LancamentoConsolidado['status']) => void;
  onDeleteLancamento: (id: string) => void;
  selectedId?: string;
  onSelectLancamento: (id: string | undefined) => void;
  usuarioLogado: UsuarioAutenticado;
  permissoes: PermissoesPerfil;
}

export const Lancamentos: React.FC<LancamentosProps> = ({
  lancamentos,
  geradores,
  motoristas,
  onAddLancamento,
  onUpdateStatus,
  onDeleteLancamento,
  selectedId,
  onSelectLancamento,
  usuarioLogado,
  permissoes
}) => {
  const getBrasiliaDate = (): string => {
    return new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).split(' ')[0];
  };
  const [data, setData] = useState<string>(getBrasiliaDate());
  const [placa, setPlaca] = useState<string>('');
  const [motorista, setMotorista] = useState<string>('');
  const [raioKm, setRaioKm] = useState<number>(0);
  const [geradorSelecionado, setGeradorSelecionado] = useState<string>('');
  const [pesoTon, setPesoTon] = useState<number>(0);
  const [ticketPesagemEntrada, setTicketPesagemEntrada] = useState<string>('');
  const [ticketPesagemSaida, setTicketPesagemSaida] = useState<string>('');
  const [observacao, setObservacao] = useState<string>('');
  const [tipoResiduo, setTipoResiduo] = useState<string>('Pneus Inservíveis - Classe IIA');
  const [selectedGeradorIndex, setSelectedGeradorIndex] = useState<number>(0);

  const handleClear = () => {
    setPlaca('');
    setMotorista('');
    setRaioKm(0);
    setGeradorSelecionado('');
    setPesoTon(0);
    setTicketPesagemEntrada('');
    setTicketPesagemSaida('');
    setObservacao('');
    setTipoResiduo('Pneus Inservíveis - Classe IIA');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placa || !motorista || !geradorSelecionado || pesoTon <= 0 || !ticketPesagemEntrada) {
      alert("Por favor, preencha todos os campos obrigatórios (Placa, Motorista, Gerador, Peso e Ticket de Entrada).");
      return;
    }

    const geradorObj = geradores.find(g => g.razao_social === geradorSelecionado) || geradores[selectedGeradorIndex];
    const finParams = PARAMETROS_FINANCEIROS_PADRAO[geradorObj.razao_social] || {
      valor_por_tonelada: 200,
      proximo_numero_ddr: String(12400 + lancamentos.length),
      nome_engenheiro_prefeitura: "Engenheiro Responsável",
      email_engenheiro: "engenheiro@prefeitura.gov.br",
      telefone_engenheiro: "(35) 99999-9999"
    };

    const dEntrada: DadosEntrada = {
      data,
      placa,
      motorista,
      raio_km: Number(raioKm),
      municipio_coleta: geradorObj.municipio,
      peso_ton: Number(pesoTon),
      ticket_pesagem_entrada: ticketPesagemEntrada,
      observacao,
      tipo_residuo: tipoResiduo
    };

    const dSaida: DadosSaida = {
      data,
      placa: "KLY-1A55",
      carreta_cacamba: "C-12",
      motorista: "Mauricio Pessini Jr.",
      pedagio: 12.50,
      destino: "Recicladora São Paulo",
      peso_ton: Number(pesoTon),
      ticket_pesagem_saida: ticketPesagemSaida || `G${Number(ticketPesagemEntrada.replace(/\D/g, '')) + 1 || 520}`,
      observacao_interna: "Saída consolidada com base no peso de entrada."
    };

    const novoLancamento: LancamentoConsolidado = {
      id: `LN-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'CONCLUÍDO',
      dados_entrada: dEntrada,
      dados_saida: dSaida,
      dados_entidade_geradora: geradorObj,
      dados_entidade_receptora: RECEPTOR_PADRAO,
      parametros_financeiros: finParams
    };

    onAddLancamento(novoLancamento);
    handleClear();
  };

  const activeDetail = lancamentos.find(l => l.id === selectedId);

  const [dataEmissao, setDataEmissao] = useState<string>('');

  const handlePrintRecibo = () => {
    setDataEmissao(new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }));
    setTimeout(() => window.print(), 100);
  };

  const totalViagensHoje = lancamentos.filter(l => l.dados_entrada.data === data).length || lancamentos.length;
  const totalPesoHoje = lancamentos.reduce((acc, curr) => acc + curr.dados_entrada.peso_ton, 0);
  const mediaRaioKm = Math.round(lancamentos.reduce((acc, curr) => acc + curr.dados_entrada.raio_km, 0) / (lancamentos.length || 1));
  const ultimoHorario = "14:22";

  return (
    <div id="lancamentos-view" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans">
            Espelho Entrada Ecoponto
          </h1>
          <p className="text-sm text-on-surface-variant">
            Gerencie e monitore pesagens de borracha inservível, balança e controle de transporte.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-lg p-6">
          <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-5">
            <ClipboardList className="text-industrial-blue-deep" size={20} />
            <h2 className="text-lg font-bold text-on-surface font-sans">
              (+) Novo Lançamento de Balança
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <Calendar size={12} /> Data
                </label>
                <input 
                  type="date" 
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <Truck size={12} /> Placa do Veículo
                </label>
                <input 
                  type="text" 
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  placeholder="Ex: ABC-1234"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <User size={12} /> Motorista
                </label>
                <select 
                  value={motorista}
                  onChange={(e) => setMotorista(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                >
                  <option value="">Selecione o motorista...</option>
                  {motoristas.map((m) => (
                    <option key={m.id} value={m.nome}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <MapPin size={12} /> Raio KM (Distância)
                </label>
                <input 
                  type="number" 
                  value={raioKm || ''}
                  onChange={(e) => setRaioKm(Number(e.target.value))}
                  placeholder="Ex: 45"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <Building size={12} /> Gerador (Razão Social)
                </label>
                <select 
                  value={geradorSelecionado}
                  onChange={(e) => {
                    setGeradorSelecionado(e.target.value);
                    const idx = geradores.findIndex(ger => ger.razao_social === e.target.value);
                    if (idx !== -1) setSelectedGeradorIndex(idx);
                  }}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                >
                  <option value="">Selecione o gerador...</option>
                  {geradores.map((g) => (
                    <option key={g.cnpj} value={g.razao_social}>
                      {g.razao_social}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <Scale size={12} /> Peso (Toneladas)
                </label>
                <input 
                  type="number" 
                  step="0.001"
                  value={pesoTon || ''}
                  onChange={(e) => setPesoTon(Number(e.target.value))}
                  placeholder="Ex: 8.295"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5 flex-nowrap">
                  <FileText size={12} className="shrink-0" /> N° Ticket Entrada
                </label>
                <input 
                  type="text" 
                  value={ticketPesagemEntrada}
                  onChange={(e) => setTicketPesagemEntrada(e.target.value.toUpperCase())}
                  placeholder="Ex: G510"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5 flex-nowrap">
                  <Info size={12} className="shrink-0" /> Observação / Motivo
                </label>
                <select 
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="AUSENTE">AUSENTE</option>
                  <option value="CARGA DE CARRETA">CARGA DE CARRETA</option>
                  <option value="CARGA DE CARRETA - COLETA">CARGA DE CARRETA - COLETA</option>
                  <option value="COLETA CONTRATADA">COLETA CONTRATADA</option>
                  <option value="COLETA DE PNEUS MISTOS">COLETA DE PNEUS MISTOS</option>
                  <option value="COLETA DIFUSA">COLETA DIFUSA</option>
                  <option value="EXAME PERIÓDICO">EXAME PERIÓDICO</option>
                  <option value="FÉRIAS">FÉRIAS</option>
                  <option value="PÁTIO">PÁTIO</option>
                  <option value="TRANSFERÊNCIA DE ESTOQUE">TRANSFERÊNCIA DE ESTOQUE</option>
                  <option value="TROCAR CAMINHÃO">TROCAR CAMINHÃO</option>
                  <option value="VEÍCULO CONSERTANDO">VEÍCULO CONSERTANDO</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5 flex-nowrap">
                  <Clock size={12} className="shrink-0" /> Tipo de Resíduo
                </label>
                <select 
                  value={tipoResiduo}
                  onChange={(e) => setTipoResiduo(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                >
                  <option value="Pneus Inservíveis - Classe IIA">Pneus Inservíveis - Classe IIA</option>
                  <option value="Artefatos de Borracha triturada">Artefatos de Borracha triturada</option>
                  <option value="Pneus de Carga Desbastados">Pneus de Carga Desbastados</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                type="button" 
                onClick={handleClear}
                className="px-4 py-2 text-sm font-bold text-outline hover:bg-surface-container-low rounded border border-outline-variant transition cursor-pointer"
              >
                Limpar Campos
              </button>
              <button 
                type="submit" 
                className="px-6 py-2 text-sm font-bold bg-industrial-blue-deep hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer"
              >
                Salvar Lançamento
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-surface border border-outline-variant rounded-lg p-5">
            <div className="flex justify-between items-center mb-4 border-b border-outline-variant pb-2">
              <h3 className="text-sm font-bold font-mono text-on-surface uppercase tracking-wider flex items-center gap-2">
                <Clock size={16} className="text-automation-azure" /> Lançamentos
              </h3>
              <span className="text-[10px] font-mono font-bold bg-industrial-blue-deep text-white px-2 py-0.5 rounded">
                HOJE
              </span>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {lancamentos.map((l) => (
                <div 
                  key={l.id} 
                  onClick={() => onSelectLancamento(l.id)}
                  className={`p-3 border rounded transition-all cursor-pointer ${
                    selectedId === l.id 
                    ? 'bg-surface-container border-industrial-blue-deep' 
                    : 'bg-white border-outline-variant hover:bg-surface-container-low/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-xs font-bold text-on-surface">{l.dados_entrada.placa}</span>
                    <span className="text-[10px] text-outline">{l.dados_entrada.data}</span>
                  </div>
                  <p className="text-xs text-on-surface font-medium truncate">{l.dados_entrada.motorista}</p>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-dotted border-outline-variant">
                    <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {l.dados_entrada.peso_ton.toFixed(3)} T
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-medium">{l.dados_entrada.municipio_coleta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-outline-variant rounded-lg p-3 flex flex-col justify-between h-20">
              <span className="text-[10px] font-mono text-outline uppercase">Viagens</span>
              <span className="text-2xl font-bold text-on-surface">{totalViagensHoje}</span>
            </div>
            <div className="bg-white border border-outline-variant rounded-lg p-3 flex flex-col justify-between h-20">
              <span className="text-[10px] font-mono text-outline uppercase">Peso Total</span>
              <span className="text-2xl font-bold text-success-green">{totalPesoHoje.toFixed(1)} T</span>
            </div>
            <div className="bg-white border border-outline-variant rounded-lg p-3 flex flex-col justify-between h-20">
              <span className="text-[10px] font-mono text-outline uppercase">Média Raio</span>
              <span className="text-xl font-bold text-alert-orange">{mediaRaioKm} km</span>
            </div>
            <div className="bg-white border border-outline-variant rounded-lg p-3 flex flex-col justify-between h-20">
              <span className="text-[10px] font-mono text-outline uppercase">Último Reg.</span>
              <span className="text-xl font-bold text-automation-azure">{ultimoHorario}</span>
            </div>
          </div>
        </div>
      </div>

      {activeDetail && (
        <div className="print-area bg-white border-2 border-industrial-blue-deep rounded-lg p-6 shadow-md space-y-4">
          {/* Cabeçalho do recibo — aparece somente na impressão */}
          <div className="hidden print-only">
            <div className="flex items-center justify-between gap-6 border-b-2 border-black pb-4">
              <img
                src="/logo-ciclonew.png"
                alt="Ciclonew Reciclagem Ltda."
                className="h-24 object-contain"
              />
              <div className="text-right">
                <p className="text-xl font-bold uppercase tracking-wider text-black">
                  Recibo de Lançamento de Entrada
                </p>
                <p className="text-sm font-semibold text-black mt-1">
                  Nº {activeDetail.id} • Status: {activeDetail.status}
                </p>
                {dataEmissao && (
                  <p className="text-xs text-black mt-1">Emitido em: {dataEmissao}</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center border-b border-outline-variant pb-3 no-print">
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-industrial-blue-deep">{activeDetail.id}</span>
              <span className="text-sm font-medium text-outline">|</span>
              <span className="text-sm text-on-surface-variant font-mono">Detalhes do Lançamento de Entrada</span>
            </div>
            <div className="flex items-center gap-3 no-print">
              {permissoes.excluirLancamento ? (
                <button 
                  onClick={() => {
                    if (confirm("Deseja realmente excluir este lançamento?")) {
                      onDeleteLancamento(activeDetail.id);
                      onSelectLancamento(undefined);
                    }
                  }}
                  className="text-error-red hover:bg-red-50 p-1.5 rounded transition cursor-pointer"
                  title="Excluir Lançamento"
                >
                  <Trash2 size={16} />
                </button>
              ) : (
                <div 
                  className="p-1.5 text-slate-300 flex items-center gap-1 cursor-not-allowed"
                  title="Exclusão restrita ao Administrador"
                >
                  <Lock size={14} />
                  <span className="text-[10px] font-mono uppercase tracking-wider font-semibold">Bloqueado</span>
                </div>
              )}
              <button 
                onClick={handlePrintRecibo}
                className="text-xs font-bold text-outline hover:underline cursor-pointer border border-outline-variant px-2 py-1 rounded"
              >
                <Printer size={12} />
                <span>IMPRIMIR RECIBO</span>
              </button>
              <button 
                onClick={() => onSelectLancamento(undefined)}
                className="text-xs font-bold text-outline hover:underline cursor-pointer"
              >
                FECHAR
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-4">
              <h4 className="font-bold text-on-surface text-sm uppercase tracking-wider font-sans border-b border-dotted pb-1 flex justify-between">
                <span>Balança de Entrada (Ecoponto)</span>
                <span className="text-[11px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded">Dados de Entrada</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4 text-xs font-mono">
                <div>
                  <span className="text-outline block">DATA COLETA</span>
                  <span className="text-on-surface font-sans text-sm font-medium">{activeDetail.dados_entrada.data}</span>
                </div>
                <div>
                  <span className="text-outline block">PLACA</span>
                  <span className="text-on-surface text-sm font-bold">{activeDetail.dados_entrada.placa}</span>
                </div>
                <div>
                  <span className="text-outline block">MOTORISTA</span>
                  <span className="text-on-surface font-sans text-sm font-medium">{activeDetail.dados_entrada.motorista}</span>
                </div>
                <div>
                  <span className="text-outline block">TICKET ENTRADA</span>
                  <span className="text-on-surface text-sm font-bold text-industrial-blue-deep">{activeDetail.dados_entrada.ticket_pesagem_entrada}</span>
                </div>
                <div>
                  <span className="text-outline block">PESO ENTRADA</span>
                  <span className="text-on-surface text-sm font-bold text-success-green">{activeDetail.dados_entrada.peso_ton.toFixed(3)} Toneladas</span>
                </div>
                <div>
                  <span className="text-outline block">RAIO KM</span>
                  <span className="text-on-surface font-sans text-sm">{activeDetail.dados_entrada.raio_km} km</span>
                </div>
                <div>
                  <span className="text-outline block">MUNICÍPIO DE COLETA</span>
                  <span className="text-on-surface font-sans text-sm font-medium">{activeDetail.dados_entrada.municipio_coleta || "—"}</span>
                </div>
                <div className="col-span-1 sm:col-span-2 md:col-span-3">
                  <span className="text-outline block font-sans">OBSERVAÇÃO / MOTIVO</span>
                  <span className="text-on-surface-variant font-sans text-sm leading-relaxed block bg-slate-50 p-2.5 rounded border border-slate-100 uppercase font-semibold">
                    {activeDetail.dados_entrada.observacao || "Nenhuma observação informada."}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-2 border-t border-slate-100 pt-4 no-print">
                <span className="text-xs font-bold text-outline">ALTERAR STATUS:</span>
                <div className="flex gap-1.5">
                  {(['CONCLUÍDO'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateStatus(activeDetail.id, st)}
                      className={`px-2 py-1 text-[10px] font-bold font-mono rounded border transition cursor-pointer ${
                        activeDetail.status === st 
                        ? 'bg-industrial-blue-deep text-white border-industrial-blue-deep' 
                        : 'bg-white text-on-surface border-outline-variant hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Rodapé do recibo — aparece somente na impressão */}
          <div className="hidden print-only pt-6 border-t border-black">
            <p className="text-xs font-bold text-black uppercase tracking-wider">
              Ciclonew Reciclagem Ltda. — Ecoponto Guaxupé
            </p>
            <p className="text-[10px] text-black mt-1">
              Documento emitido eletronicamente pelo Sistema de Gestão Industrial • Ciclonew Reciclagem Ltda.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
