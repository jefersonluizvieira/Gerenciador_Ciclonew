/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, 
  Truck, 
  User, 
  Navigation, 
  Scale, 
  FileText, 
  Info, 
  Plus, 
  Trash2, 
  Lock,
  ArrowRightLeft,
  Search,
  Filter
} from 'lucide-react';
import { Transferencia, PermissoesPerfil, UsuarioAutenticado, Motorista } from '../types';

interface TransferenciasProps {
  transferencias: Transferencia[];
  motoristas: Motorista[];
  onAddTransferencia: (nova: Transferencia) => void;
  onDeleteTransferencia: (id: string) => void;
  usuarioLogado: UsuarioAutenticado | null;
  permissoes: PermissoesPerfil;
}

export const Transferencias: React.FC<TransferenciasProps> = ({
  transferencias,
  motoristas,
  onAddTransferencia,
  onDeleteTransferencia,
  usuarioLogado,
  permissoes
}) => {
  // Form state
  const [data, setData] = useState<string>(new Date().toISOString().split('T')[0]);
  const [placa, setPlaca] = useState<string>('');
  const [carretaCacamba, setCarretaCacamba] = useState<string>('');
  const [motorista, setMotorista] = useState<string>('');
  const [destino, setDestino] = useState<string>('');
  const [pesoTon, setPesoTon] = useState<number>(0);
  const [ticketPesagem, setTicketPesagem] = useState<string>('');
  const [observacao, setObservacao] = useState<'Pneus Mistos' | 'Pneus Passeio' | 'Pneus Grandes' | 'Sucatas' | 'Câmaras de Ar'>('Pneus Mistos');

  // Search/Filter state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterObs, setFilterObs] = useState<string>('ALL');

  // Clear fields
  const handleClear = () => {
    setPlaca('');
    setCarretaCacamba('');
    setMotorista('');
    setDestino('');
    setPesoTon(0);
    setTicketPesagem('');
    setObservacao('Pneus Mistos');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placa || !carretaCacamba || !motorista || !destino || pesoTon <= 0 || !ticketPesagem) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    const novaTransferencia: Transferencia = {
      id: `TR-${Math.floor(5000 + Math.random() * 4999)}`,
      data,
      placa: placa.toUpperCase(),
      carreta_cacamba: carretaCacamba.toUpperCase(),
      motorista,
      destino,
      peso_ton: Number(pesoTon),
      ticket_pesagem: ticketPesagem.toUpperCase(),
      observacao
    };

    onAddTransferencia(novaTransferencia);
    handleClear();
  };

  // Month-to-date totalizer (July 2026 or current active month in dataset)
  // Let's parse month labels based on current month's transferencias
  const currentMonthYear = data.substring(0, 7); // YYYY-MM
  const currentMonthName = new Date(data + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  // Calculate sum of weight of transferences in the active selected month
  const transferenciasNoMes = transferencias.filter(t => t.data.startsWith(currentMonthYear));
  const totalToneladasMes = transferenciasNoMes.reduce((acc, curr) => acc + curr.peso_ton, 0);

  // Filter transferences for table
  const filteredTransferencias = transferencias.filter(t => {
    const matchesSearch = 
      t.motorista.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destino.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ticket_pesagem.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterObs === 'ALL' || t.observacao === filterObs;
    return matchesSearch && matchesFilter;
  });

  return (
    <div id="transferencias-view" className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans">
            Controle de Saídas (Transferências)
          </h1>
          <p className="text-sm text-on-surface-variant">
            Registre e monitore as saídas de borrachas e transferências interunidades / parceiros.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column (Symmetrical layout) */}
        <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-5">
              <ArrowRightLeft className="text-industrial-blue-deep" size={20} />
              <h2 className="text-lg font-bold text-on-surface font-sans">
                (+) Nova Transferência de Estoque
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Row 1 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Calendar size={12} /> Data
                  </label>
                  <input 
                    id="trans-input-data"
                    type="date" 
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Truck size={12} /> Placa (Cavalo)
                  </label>
                  <input 
                    id="trans-input-placa"
                    type="text" 
                    value={placa}
                    onChange={(e) => setPlaca(e.target.value)}
                    placeholder="Ex: KLY-1A55"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Truck size={12} /> Carreta ou Caçamba
                  </label>
                  <input 
                    id="trans-input-carreta"
                    type="text" 
                    value={carretaCacamba}
                    onChange={(e) => setCarretaCacamba(e.target.value)}
                    placeholder="Ex: C-12 / CA-08"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>
              </div>

              {/* Row 2 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <User size={12} /> Motorista
                  </label>
                  <select 
                    id="trans-select-motorista"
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

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Navigation size={12} /> Destino
                  </label>
                  <input 
                    id="trans-input-destino"
                    type="text" 
                    value={destino}
                    onChange={(e) => setDestino(e.target.value)}
                    placeholder="Ex: Recicladora São Paulo"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Scale size={12} /> Peso (Tonelada)
                  </label>
                  <input 
                    id="trans-input-peso"
                    type="number" 
                    step="0.001"
                    value={pesoTon || ''}
                    onChange={(e) => setPesoTon(Number(e.target.value))}
                    placeholder="Ex: 14.530"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>
              </div>

              {/* Row 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <FileText size={12} /> Ticket Pesagem
                  </label>
                  <input 
                    id="trans-input-ticket"
                    type="text" 
                    value={ticketPesagem}
                    onChange={(e) => setTicketPesagem(e.target.value)}
                    placeholder="Ex: TK-9905"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-semibold text-outline-variant uppercase tracking-wider font-sans flex items-center gap-1.5">
                    <Info size={12} /> Classificação (Observação)
                  </label>
                  <select 
                    id="trans-select-observacao"
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value as any)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  >
                    <option value="Pneus Mistos">Pneus Mistos</option>
                    <option value="Pneus Passeio">Pneus Passeio</option>
                    <option value="Pneus Grandes">Pneus Grandes</option>
                    <option value="Sucatas">Sucatas</option>
                    <option value="Câmaras de Ar">Câmaras de Ar</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
                <button 
                  id="trans-btn-limpar"
                  type="button" 
                  onClick={handleClear}
                  className="px-4 py-2 text-sm font-bold text-outline hover:bg-surface-container-low rounded border border-outline-variant transition cursor-pointer"
                >
                  Limpar Campos
                </button>
                <button 
                  id="trans-btn-salvar"
                  type="submit" 
                  className="px-6 py-2 text-sm font-bold bg-industrial-blue-deep hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer flex items-center gap-2"
                >
                  <Plus size={16} />
                  <span>Registrar Saída</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Monthly Totalizer & Quick Summary */}
        <div className="space-y-6">
          {/* KPI Card */}
          <div id="trans-kpi-card" className="bg-surface border-2 border-industrial-blue-deep rounded-lg p-6 flex flex-col justify-between h-[180px]">
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold text-industrial-blue-deep tracking-wider uppercase">
                Tons Transferidas no Mês
              </span>
              <p className="text-xs text-outline capitalize">{currentMonthName}</p>
            </div>
            <div className="flex items-baseline gap-2 pt-2">
              <span className="text-3xl font-extrabold tracking-tight text-on-surface">
                {totalToneladasMes.toFixed(3)}
              </span>
              <span className="text-sm font-bold text-on-surface-variant">Toneladas</span>
            </div>
            <div className="text-[10px] font-mono text-outline-variant">
              Baseado na data de transferência selecionada.
            </div>
          </div>

          {/* Quick instructions / Help */}
          <div className="bg-surface border border-outline-variant rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider font-mono">Diretrizes Logísticas</h3>
            <ul className="text-xs text-on-surface-variant space-y-2 list-disc pl-4">
              <li>Todas as saídas devem conter o ticket emitido na balança rodoviária de pesagem.</li>
              <li>A classificação da carga (Pneus Mistos, Passeio, etc.) impacta os relatórios de destinação final e faturamento ambiental da empresa.</li>
              <li>Certifique-se de preencher a placa do cavalo mecânico do caminhão de forma exata.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* List of last transferences */}
      <div className="bg-surface border border-outline-variant rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant pb-4">
          <div>
            <h2 className="text-lg font-bold text-on-surface font-sans">
              Últimas Transferências
            </h2>
            <p className="text-xs text-on-surface-variant">
              Histórico de envios, matrizes e transferências de pneus.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-outline" size={16} />
              <input 
                id="trans-search-input"
                type="text"
                placeholder="Buscar motorista, placa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 text-xs bg-white border border-outline-variant rounded-md w-full sm:w-60 focus:outline-none focus:border-industrial-blue-deep"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={14} className="text-outline" />
              <select
                id="trans-filter-select"
                value={filterObs}
                onChange={(e) => setFilterObs(e.target.value)}
                className="p-2 text-xs bg-white border border-outline-variant rounded-md focus:outline-none focus:border-industrial-blue-deep"
              >
                <option value="ALL">Todas Classificações</option>
                <option value="Pneus Mistos">Pneus Mistos</option>
                <option value="Pneus Passeio">Pneus Passeio</option>
                <option value="Pneus Grandes">Pneus Grandes</option>
                <option value="Sucatas">Sucatas</option>
                <option value="Câmaras de Ar">Câmaras de Ar</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-slate-50 text-[10px] font-mono font-bold text-outline uppercase tracking-wider">
                <th className="py-3 px-4">CÓDIGO</th>
                <th className="py-3 px-4">DATA</th>
                <th className="py-3 px-4">VEÍCULO (PLACA / ACOPLADO)</th>
                <th className="py-3 px-4">MOTORISTA</th>
                <th className="py-3 px-4">DESTINO</th>
                <th className="py-3 px-4 text-right">PESO (TON)</th>
                <th className="py-3 px-4">TICKET</th>
                <th className="py-3 px-4">CLASSIFICAÇÃO</th>
                <th className="py-3 px-4 text-center">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-xs">
              {filteredTransferencias.length > 0 ? (
                filteredTransferencias.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-industrial-blue-deep">{t.id}</td>
                    <td className="py-3.5 px-4">{new Date(t.data + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-on-surface">{t.placa}</div>
                      <div className="text-[10px] font-mono text-outline">{t.carreta_cacamba}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium">{t.motorista}</td>
                    <td className="py-3.5 px-4 text-on-surface-variant truncate max-w-[180px]" title={t.destino}>{t.destino}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-success-green">{t.peso_ton.toFixed(3)} T</td>
                    <td className="py-3.5 px-4 font-mono font-semibold">{t.ticket_pesagem}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.observacao === 'Pneus Mistos' ? 'bg-blue-50 text-blue-700' :
                        t.observacao === 'Pneus Passeio' ? 'bg-green-50 text-green-700' :
                        t.observacao === 'Pneus Grandes' ? 'bg-purple-50 text-purple-700' :
                        t.observacao === 'Sucatas' ? 'bg-amber-50 text-amber-700' :
                        'bg-rose-50 text-rose-700'
                      }`}>
                        {t.observacao}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {permissoes.excluirLancamento ? (
                        <button 
                          id={`trans-delete-btn-${t.id}`}
                          onClick={() => {
                            if (confirm("Deseja realmente deletar esta transferência?")) {
                              onDeleteTransferencia(t.id);
                            }
                          }}
                          className="text-error-red hover:bg-red-50 p-1.5 rounded transition cursor-pointer"
                          title="Excluir Registro"
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <div className="text-slate-300 flex items-center justify-center" title="Apenas administrador pode deletar">
                          <Lock size={12} />
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-on-surface-variant italic font-sans">
                    Nenhuma transferência encontrada para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
