/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { 
  TrendingUp, 
  Trash2, 
  MapPin, 
  Activity, 
  Download, 
  ArrowUpRight, 
  RefreshCw, 
  FileText,
  Clock,
  ShieldCheck,
  User
} from 'lucide-react';
import { LancamentoConsolidado } from '../types';
import { formatarMoeda } from '../initialData';

interface DashboardProps {
  lancamentos: LancamentoConsolidado[];
  onSelectLancamento: (id: string) => void;
  onNavigateToTab: (tab: string) => void;
  podeLancar?: boolean;
}

// Static chart data conforming to the mockup look
const dadosGraficoAnual = [
  { mes: 'Jan', toneladas: 15.2 },
  { mes: 'Fev', toneladas: 24.5 },
  { mes: 'Mar', toneladas: 22.1 },
  { mes: 'Abr', toneladas: 45.8 },
  { mes: 'Mai', toneladas: 40.2 },
  { mes: 'Jun', toneladas: 72.4 },
  { mes: 'Jul', toneladas: 65.1 },
  { mes: 'Ago', toneladas: 69.8 },
  { mes: 'Set', toneladas: 58.3 },
  { mes: 'Out', toneladas: 78.5 },
  { mes: 'Nov', toneladas: 68.2 },
  { mes: 'Dez', toneladas: 84.2 }
];

// Retorna a data atual no fuso horário de Brasília (America/Sao_Paulo, UTC-3)
const getBrasiliaDate = (): string => {
  return new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).split(' ')[0];
};

export const Dashboard: React.FC<DashboardProps> = ({ lancamentos, onSelectLancamento, onNavigateToTab, podeLancar = true }) => {
  const [lastRefreshed, setLastRefreshed] = useState<string>(getBrasiliaDate());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Compute real statistics from our state
  const totalToneladas = lancamentos.reduce((acc, curr) => acc + curr.dados_entrada.peso_ton, 0);
  const lancamentosHoje = lancamentos.filter(l => l.dados_entrada.data === lastRefreshed).length;

  // Find all motoristas and sum their tons for the current month
  const currentMonthStr = new Date().toISOString().substring(0, 7); // e.g., "2026-07"
  // Filter launches of current (or latest) month
  let monthlyLaunches = lancamentos.filter(l => l.dados_entrada.data.startsWith(currentMonthStr));
  let monthLabel = "JULHO";
  if (monthlyLaunches.length === 0 && lancamentos.length > 0) {
    const months = lancamentos.map(l => l.dados_entrada.data.substring(0, 7));
    const latestMonth = months.reduce((max, cur) => cur > max ? cur : max, months[0]);
    monthlyLaunches = lancamentos.filter(l => l.dados_entrada.data.startsWith(latestMonth));
    const monthNum = latestMonth.split('-')[1];
    const monthNames: Record<string, string> = {
      '01': 'JANEIRO', '02': 'FEVEREIRO', '03': 'MARÇO', '04': 'ABRIL',
      '05': 'MAIO', '06': 'JUNHO', '07': 'JULHO', '08': 'AGOSTO',
      '09': 'SETEMBRO', '10': 'OUTUBRO', '11': 'NOVEMBRO', '12': 'DEZEMBRO'
    };
    monthLabel = monthNames[monthNum] || latestMonth;
  } else {
    const monthNum = currentMonthStr.split('-')[1];
    const monthNames: Record<string, string> = {
      '01': 'JANEIRO', '02': 'FEVEREIRO', '03': 'MARÇO', '04': 'ABRIL',
      '05': 'MAIO', '06': 'JUNHO', '07': 'JULHO', '08': 'AGOSTO',
      '09': 'SETEMBRO', '10': 'OUTUBRO', '11': 'NOVEMBRO', '12': 'DEZEMBRO'
    };
    monthLabel = monthNames[monthNum] || currentMonthStr;
  }

  // Group by motorista
  const motoristaMap: Record<string, number> = {};
  monthlyLaunches.forEach(l => {
    const mot = l.dados_entrada.motorista;
    motoristaMap[mot] = (motoristaMap[mot] || 0) + l.dados_entrada.peso_ton;
  });

  // Sort by tonnage descending
  const motoristaTotals = Object.entries(motoristaMap)
    .map(([motorista, toneladas]) => ({ motorista, toneladas }))
    .sort((a, b) => b.toneladas - a.toneladas)
    .slice(0, 3); // Get top 3 motoristas for the KPI card

  const maxTons = motoristaTotals.length > 0 ? Math.max(...motoristaTotals.map(m => m.toneladas)) : 1;
  
  // Unique cities from active prefeituras
  const uniqueCidades = Array.from(new Set(lancamentos.map(l => l.dados_entrada.municipio_coleta)));
  const totalMunicipios = uniqueCidades.length > 0 ? uniqueCidades.length : 4;

  const totalOrcamento = lancamentos.reduce((acc, curr) => {
    return acc + (curr.dados_entrada.peso_ton * curr.parametros_financeiros.valor_por_tonelada);
  }, 0);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setLastRefreshed(getBrasiliaDate());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Upper Title Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans">
            Dashboard Operacional
          </h1>
          <p className="text-sm text-on-surface-variant">
            Análise densa de produtividade por pesagem e fluxo logístico da Ciclonew Reciclagem.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {podeLancar && (
            <button 
              id="btn-nav-novo-lancamento"
              onClick={() => onNavigateToTab('lancamentos')}
              className="flex items-center gap-2 bg-industrial-blue-deep hover:bg-opacity-95 text-white text-sm font-medium px-4 py-2 rounded-md transition-all shadow-sm cursor-pointer"
            >
              <Activity size={16} />
              <span>+ Novo Lançamento</span>
            </button>
          )}
          <button 
            id="btn-export-all"
            onClick={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(lancamentos, null, 2));
              const downloadAnchor = document.createElement('a');
              downloadAnchor.setAttribute("href", dataStr);
              downloadAnchor.setAttribute("download", "lancamentos_barao_pneus.json");
              document.body.appendChild(downloadAnchor);
              downloadAnchor.click();
              downloadAnchor.remove();
            }}
            className="flex items-center gap-2 border border-outline-variant hover:bg-surface-container-low text-on-surface text-sm font-medium px-4 py-2 rounded-md transition-all cursor-pointer"
          >
            <Download size={16} />
            <span>Exportar Dados</span>
          </button>
          <button 
            id="btn-refresh-dashboard"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`flex items-center gap-2 border border-outline-variant hover:bg-surface-container-low text-on-surface text-xs font-bold px-3 py-1.5 rounded-md transition-all cursor-pointer ${isRefreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Atualizar dados"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Data info bar */}
      <div className="bg-slate-50 border border-outline-variant rounded-lg p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-mono text-outline">
          <Clock size={12} className="text-industrial-blue-deep" />
          <span>Dados atualizados em: <span className="text-on-surface font-bold">{lastRefreshed}</span></span>
          <span className="text-[10px] text-success-green">| {lancamentos.length} registro(s) no sistema</span>
          <span className="text-[10px] text-outline">| {lancamentosHoje} lançamento(s) hoje</span>
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1 */}
        <div id="kpi-motoristas" className="bg-surface border border-outline-variant rounded-lg p-5 flex flex-col justify-between h-full min-h-[120px]">
          <div className="space-y-2 w-full">
            <span className="text-[11px] font-mono font-semibold text-outline tracking-wider uppercase flex justify-between">
              <span>Tons Acumuladas / Motorista ({monthLabel})</span>
              <span className="text-industrial-blue-deep font-bold flex items-center gap-0.5"><User size={10}/> TOP</span>
            </span>
            {motoristaTotals.length > 0 ? (
              <div className="space-y-2 pt-1">
                {motoristaTotals.map((m) => (
                  <div key={m.motorista} className="space-y-0.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-on-surface truncate max-w-[150px]">{m.motorista}</span>
                      <span className="font-mono font-semibold text-on-surface">{m.toneladas.toFixed(3)} T</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-industrial-blue-deep h-1.5 rounded-full" 
                        style={{ width: `${(m.toneladas / maxTons) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-on-surface-variant italic pt-2">Nenhum lançamento no mês</p>
            )}
          </div>
        </div>

        {/* KPI 2 */}
        <div id="kpi-toneladas" className="bg-surface border border-outline-variant rounded-lg p-5 flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-semibold text-outline tracking-wider uppercase">
              Peso Total (Toneladas)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-on-surface">
                {totalToneladas.toFixed(3)} T
              </span>
              <span className="text-xs font-semibold text-success-green flex items-center gap-0.5">
                <ArrowUpRight size={12} />
                +8.4%
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">Líquido de entrada pesada</p>
          </div>
          <div className="p-3 bg-surface-container-low text-industrial-blue-deep rounded-md">
            <Trash2 size={20} />
          </div>
        </div>

        {/* KPI 3 */}
        <div id="kpi-municipios" className="bg-surface border border-outline-variant rounded-lg p-5 flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-semibold text-outline tracking-wider uppercase">
              Municípios Atendidos
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-on-surface">
                {totalMunicipios}
              </span>
              <span className="text-xs font-semibold text-outline">Ativos</span>
            </div>
            <p className="text-xs text-on-surface-variant">Cidades de coleta integrada</p>
          </div>
          <div className="p-3 bg-surface-container-low text-industrial-blue-deep rounded-md">
            <MapPin size={20} />
          </div>
        </div>
      </div>

      {/* Main Graph & Sidebar Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productivity Chart */}
        <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-on-surface font-sans">
                  Relação de Toneladas / Mês
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Comparativo anual de produtividade por pesagem bruta de borracha recebida.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-full bg-automation-azure"></span>
                  Ano Atual
                </span>
                <span className="flex items-center gap-1.5 text-outline">
                  <span className="w-2.5 h-2.5 rounded-full bg-outline-variant"></span>
                  Ano Anterior
                </span>
              </div>
            </div>
          </div>

          <div className="h-64 mt-6 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dadosGraficoAnual} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="mes" 
                  tickLine={false} 
                  axisLine={false} 
                  style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fill: '#71787e' }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fill: '#71787e' }}
                  unit="T"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #CBD5E1', 
                    borderRadius: 4,
                    fontFamily: 'var(--font-sans)',
                    fontSize: 12
                  }}
                  formatter={(value: any) => [`${value} Toneladas`, 'Peso']}
                />
                <Line 
                  type="monotone" 
                  dataKey="toneladas" 
                  stroke="#0199DC" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 1 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-surface border border-outline-variant rounded-lg p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider font-mono">
                Atividade Recente
              </h3>
              <button onClick={handleRefresh} disabled={isRefreshing} className={`text-automation-azure hover:text-opacity-80 transition cursor-pointer ${isRefreshing ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
            </div>
            
            <div className="space-y-3.5 divide-y divide-outline-variant">
              {lancamentos.slice(0, 4).map((l, idx) => (
                <div 
                  key={l.id} 
                  onClick={() => onSelectLancamento(l.id)}
                  className={`pt-3.5 first:pt-0 flex justify-between items-start cursor-pointer hover:bg-surface-container-low p-2 rounded transition-all`}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-on-surface font-sans">
                      {l.dados_entrada.placa}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {l.dados_entrada.motorista} • {l.dados_entrada.peso_ton.toFixed(3)} T
                    </p>
                    <p className="text-[10px] text-outline flex items-center gap-1">
                      <Clock size={10} />
                      {l.dados_entrada.data}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[10px] font-semibold font-mono tracking-wider px-2 py-0.5 rounded ${
                      l.status === 'CONCLUÍDO' ? 'bg-green-100 text-success-green' :
                      l.status === 'EM TRÂNSITO' ? 'bg-orange-100 text-alert-orange' :
                      'bg-blue-100 text-automation-azure'
                    }`}>
                      {l.status}
                    </span>
                    <span className="text-[11px] font-mono font-medium text-industrial-blue-deep">
                      {formatarMoeda(l.dados_entrada.peso_ton * l.parametros_financeiros.valor_por_tonelada)}
                    </span>
                  </div>
                </div>
              ))}
              {lancamentos.length === 0 && (
                <div className="py-4 text-center text-xs text-on-surface-variant italic">
                  Nenhum lançamento registrado ainda.
                </div>
              )}
            </div>
          </div>

          {podeLancar && (
            <button 
              id="btn-view-all-logs"
              onClick={() => onNavigateToTab('lancamentos')}
              className="w-full text-center border border-outline-variant hover:bg-surface-container-low text-on-surface text-xs font-bold py-2 rounded mt-4 transition cursor-pointer"
            >
              VER LOG COMPLETO
            </button>
          )}
        </div>
      </div>

      {/* Detailed table of latest launches */}
      <div className="bg-surface border border-outline-variant rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-on-surface font-sans">
            Últimos Lançamentos Detalhados
          </h3>
          <span className="text-xs text-outline font-mono">
            Mostrando {lancamentos.length} registro(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-[11px] font-mono text-outline uppercase tracking-wider">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Placa</th>
                <th className="py-3 px-4">Motorista</th>
                <th className="py-3 px-4">Município</th>
                <th className="py-3 px-4 text-right">Peso (Ton)</th>
                <th className="py-3 px-4 text-right">Faturamento</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm text-on-surface">
              {lancamentos.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-on-surface-variant italic font-sans">
                    Nenhum lançamento encontrado.
                  </td>
                </tr>
              ) : (
                lancamentos.map((l) => (
                  <tr key={l.id} className="hover:bg-surface-container-low/50 transition">
                    <td className="py-3.5 px-4 font-mono font-semibold text-outline">{l.id}</td>
                    <td className="py-3.5 px-4">{l.dados_entrada.data}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-on-surface">{l.dados_entrada.placa}</td>
                    <td className="py-3.5 px-4 font-medium">{l.dados_entrada.motorista}</td>
                    <td className="py-3.5 px-4">{l.dados_entrada.municipio_coleta}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold">{l.dados_entrada.peso_ton.toFixed(3)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-industrial-blue-deep">
                      {formatarMoeda(l.dados_entrada.peso_ton * l.parametros_financeiros.valor_por_tonelada)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded ${
                        l.status === 'CONCLUÍDO' ? 'bg-green-100 text-success-green' :
                        l.status === 'EM TRÂNSITO' ? 'bg-orange-100 text-alert-orange' :
                        'bg-blue-100 text-automation-azure'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button 
                        onClick={() => onSelectLancamento(l.id)}
                        className="text-xs font-bold text-automation-azure hover:underline cursor-pointer"
                      >
                        DETALHES
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
