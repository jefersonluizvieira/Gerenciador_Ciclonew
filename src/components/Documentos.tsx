/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Printer, 
  Copy, 
  Check, 
  Search,
  CalendarRange,
  ListChecks,
  ClipboardList,
  FilePlus2,
  History
} from 'lucide-react';
import { LancamentoConsolidado, DadosEntidadeGeradora, DadosEntidadeReceptora, DocumentoDdr, DocumentoOs, PayloadEmissaoDocumento } from '../types';
import { 
  formatarDataExtenso, 
  formatarMoeda, 
  normalizarMunicipio
} from '../initialData';

interface DocumentosProps {
  lancamentos: LancamentoConsolidado[];
  geradores: DadosEntidadeGeradora[];
  receptor: DadosEntidadeReceptora;
  documentosDdr: DocumentoDdr[];
  documentosOs: DocumentoOs[];
  onEmitirDdr: (payload: PayloadEmissaoDocumento) => Promise<DocumentoDdr | null>;
  onEmitirOs: (payload: PayloadEmissaoDocumento, valorTotal: number) => Promise<DocumentoOs | null>;
}

export const Documentos: React.FC<DocumentosProps> = ({ lancamentos, geradores, receptor, documentosDdr, documentosOs, onEmitirDdr, onEmitirOs }) => {
  // Navigation tabs for doc previews
  const [activeDocType, setActiveDocType] = useState<'DDR' | 'OS' | 'HISTORICO'>('DDR');
  
  // Selection criteria
  const [selectedGeradorName, setSelectedGeradorName] = useState<string>(geradores[0]?.razao_social || '');
  const [selectedLancamentoId, setSelectedLancamentoId] = useState<string>(lancamentos[0]?.id || '');
  const [copiado, setCopiado] = useState(false);
  const [buscaGerador, setBuscaGerador] = useState<string>('');

  // Emissão / registro do documento (o ID da tabela é o número do documento)
  const [emissaoDdr, setEmissaoDdr] = useState<{ id: number; ano: number } | null>(null);
  const [emissaoOs, setEmissaoOs] = useState<number | null>(null);
  const [emitindo, setEmitindo] = useState(false);
  const [buscaHistorico, setBuscaHistorico] = useState<string>('');

  // Geradores filtrados pela busca (lupa)
  const geradoresFiltrados = geradores.filter(
    g => g.razao_social.toLowerCase().includes(buscaGerador.toLowerCase())
  );

  // Filtro de período (pesquisa por data inicial e final)
  const [dataInicio, setDataInicio] = useState<string>('');
  const [dataFim, setDataFim] = useState<string>('');

  // Lançamentos marcados (flag) para agregar no documento
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Sync selection when launches update
  useEffect(() => {
    if (lancamentos.length > 0 && !selectedLancamentoId) {
      setSelectedLancamentoId(lancamentos[0].id);
    }
  }, [lancamentos, selectedLancamentoId]);

  // Ao alterar os dados do documento (gerador, período ou lançamentos flagados),
  // a emissão anterior perde a validade e é preciso emitir novamente.
  useEffect(() => {
    setEmissaoDdr(null);
    setEmissaoOs(null);
  }, [selectedGeradorName, dataInicio, dataFim, selectedIds.join('|')]);

  // Find currently active consolidated record
  const activeRecord = lancamentos.find(l => l.id === selectedLancamentoId) || lancamentos[0];

  // Lançamentos do gerador selecionado
  const lancamentosDoGerador = lancamentos.filter(
    l => l.dados_entidade_geradora.razao_social === selectedGeradorName
  );

  // Lançamentos do gerador dentro do período pesquisado
  const lancamentosNoPeriodo = lancamentosDoGerador.filter(l => {
    if (dataInicio && l.dados_entrada.data < dataInicio) return false;
    if (dataFim && l.dados_entrada.data > dataFim) return false;
    return true;
  });

  // Lançamentos flagados para agregação no documento
  const registrosSelecionados = selectedIds
    .map(id => lancamentos.find(l => l.id === id))
    .filter((l): l is LancamentoConsolidado => Boolean(l));

  const pesoTotalSelecionado = registrosSelecionados.reduce(
    (acc, l) => acc + l.dados_entrada.peso_ton, 0
  );

  // If there are no launches, render error/placeholder
  if (!activeRecord) {
    return (
      <div className="bg-white border border-outline-variant rounded-lg p-12 text-center text-on-surface-variant">
        Nenhum lançamento de balança disponível para gerar documentos. Vá para Lançamentos Diários primeiro.
      </div>
    );
  }

  // Registros que alimentam o documento: os flagados ou, na falta, o lançamento ativo
  const baseRecords: LancamentoConsolidado[] = registrosSelecionados.length > 0 ? registrosSelecionados : [activeRecord];
  const primeiroRegistro = baseRecords[0];

  // Totais agregados
  const pesoTotal = baseRecords.reduce((acc, l) => acc + l.dados_entrada.peso_ton, 0);
  const valorFinalCalculado = pesoTotal * primeiroRegistro.parametros_financeiros.valor_por_tonelada;
  // Apenas o ticket de entrada cadastrado em cada lançamento
  const todosTickets = baseRecords.map(l => l.dados_entrada.ticket_pesagem_entrada);

  // Registro mais recente (define a data da declaração)
  const registroMaisRecente = [...baseRecords].sort(
    (a, b) => b.dados_entrada.data.localeCompare(a.dados_entrada.data)
  )[0];

  // Normalize client city
  const municipioClienteNormalizado = normalizarMunicipio(
    primeiroRegistro.dados_entidade_geradora.municipio, 
    primeiroRegistro.dados_entidade_geradora.estado
  );

  // Format date
  const dataColetaExtensa = formatarDataExtenso(registroMaisRecente.dados_entrada.data);

  // Markdown strings matching the exact rules from the prompt
  const linhasResiduosMarkdown = baseRecords
    .map(l => `DENOMINAÇÃO: ${l.dados_entrada.tipo_residuo || 'Pneus Inservíveis - Classe IIA'} | DATA DA COLETA: ${l.dados_entrada.data} | QUANTIDADE: ${l.dados_entrada.peso_ton.toFixed(3)} | UNIDADE: TONELADAS | TICKET: ${l.dados_entrada.ticket_pesagem_entrada}`)
    .join('\n');

  const ddrMarkdown = `DECLARAÇÃO DE DESTINAÇÃO DE RESÍDUOS (D.D.R.)
D.D.R. Nº ${primeiroRegistro.parametros_financeiros.proximo_numero_ddr}/2026

ENTIDADE GERADORA
RAZÃO SOCIAL: ${primeiroRegistro.dados_entidade_geradora.razao_social}
ENDEREÇO: ${primeiroRegistro.dados_entidade_geradora.endereco} Bairro: ${primeiroRegistro.dados_entidade_geradora.bairro} MUNICÍPIO: ${municipioClienteNormalizado} CEP: ${primeiroRegistro.dados_entidade_geradora.cep}
CNPJ: ${primeiroRegistro.dados_entidade_geradora.cnpj} | Inscrição Estadual: ${primeiroRegistro.dados_entidade_geradora.inscricao_estadual}

ENTIDADE RECEPTORA
RAZÃO SOCIAL: ${receptor.razao_social}
ENDEREÇO: ${receptor.endereco}
BAIRRO: ${receptor.bairro} MUNICÍPIO: ${receptor.municipio} - ${receptor.estado} CEP: ${receptor.cep}
CNPJ: ${receptor.cnpj} | CADASTRO NA CETESB: ${receptor.cadastro_cetesb}
LICENÇA DE OPERAÇÃO: ${receptor.licenca_operacao} | CADASTRO TÉCNICO FEDERAL – IBAMA: ${receptor.ctf_ibama}

DESCRIÇÃO DOS RESÍDUOS / DESTINAÇÕES EFETUADAS
${linhasResiduosMarkdown}
QUANTIDADE TOTAL: ${pesoTotal.toFixed(3)} TONELADAS

A ${receptor.razao_social}, inscrita no CNPJ n.º ${receptor.cnpj}, DECLARA, para os devidos fins, que os resíduos acima descritos, provenientes da ${primeiroRegistro.dados_entidade_geradora.razao_social}, foram destinados adequadamente de acordo com as legislações e normas ambientais.
${receptor.municipio}, ${dataColetaExtensa}.`;

  const osMarkdown = `ORDEM DE SERVIÇO E ORÇAMENTO

PRESTADOR: ${receptor.razao_social}
CNPJ: ${receptor.cnpj}
Endereço: ${receptor.endereco}
Logística: Mauricio Pessini Jr. (ecopontoguaxupe@gallopneus.com.br) | (35) 99156-9206

DADOS DO CLIENTE (GERADOR)
Responsável Técnico: ${primeiroRegistro.parametros_financeiros.nome_engenheiro_prefeitura}
E-mail: ${primeiroRegistro.parametros_financeiros.email_engenheiro} | Tel: ${primeiroRegistro.parametros_financeiros.telefone_engenheiro}
Razão Social: ${primeiroRegistro.dados_entidade_geradora.razao_social}
CNPJ: ${primeiroRegistro.dados_entidade_geradora.cnpj}
Endereço: ${primeiroRegistro.dados_entidade_geradora.endereco}, ${primeiroRegistro.dados_entidade_geradora.bairro}, ${municipioClienteNormalizado}

PRODUTOS E SERVIÇOS
Qtd: ${pesoTotal.toFixed(3)} Ton. (${baseRecords.length} lançamento(s))
Item: Coleta, destinação e reciclagem de Pneus Inservíveis e artefatos de borracha.
Valor por Tonelada: R$ ${primeiroRegistro.parametros_financeiros.valor_por_tonelada.toFixed(2)}
VALOR FINAL: R$ ${valorFinalCalculado.toFixed(2)}

Observações Importantes:
- Orçamento calculado com base em tonelagem métrica líquida e análise logística de deslocamento.
- Validade da proposta: 7 dias a partir da data de emissão (${registroMaisRecente.dados_entrada.data}).
- Tickets de Pesagem Vinculados: ${todosTickets.join(', ')}.`;

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  // Emite (registra) o documento ativo: o ID retornado pela tabela é o número do documento
  const emitirDocumento = async (tipo: 'DDR' | 'OS'): Promise<boolean> => {
    const hoje = new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).split(' ')[0];
    const payload: PayloadEmissaoDocumento = {
      data_emissao: hoje,
      gerador_razao_social: selectedGeradorName,
      peso_total: pesoTotal,
      lancamentos_ids: baseRecords.map(l => l.id),
      periodo_inicio: dataInicio || null,
      periodo_fim: dataFim || null
    };
    setEmitindo(true);
    try {
      if (tipo === 'DDR') {
        const res = await onEmitirDdr(payload);
        if (res) { setEmissaoDdr({ id: res.id, ano: res.ano }); return true; }
        return false;
      }
      const res = await onEmitirOs(payload, valorFinalCalculado);
      if (res) { setEmissaoOs(res.id); return true; }
      return false;
    } finally {
      setEmitindo(false);
    }
  };

  const handleEmitirClick = () => {
    emitirDocumento(activeDocType === 'OS' ? 'OS' : 'DDR');
  };

  const handlePrint = () => {
    // Se o documento ativo ainda não foi emitido, registra antes de imprimir
    const precisaEmitir = activeDocType === 'OS' ? !emissaoOs : !emissaoDdr;
    if (precisaEmitir) {
      emitirDocumento(activeDocType === 'OS' ? 'OS' : 'DDR').then(() => {
        setTimeout(() => window.print(), 100);
      });
    } else {
      window.print();
    }
  };

  // Histórico: filtro de busca (gerador, nº do documento ou lançamento)
  const termo = buscaHistorico.toLowerCase();
  const ddrFiltrados = documentosDdr.filter(d =>
    d.gerador_razao_social.toLowerCase().includes(termo) ||
    String(d.id).includes(termo) ||
    d.lancamentos_ids.some(id => id.toLowerCase().includes(termo))
  );
  const osFiltrados = documentosOs.filter(d =>
    d.gerador_razao_social.toLowerCase().includes(termo) ||
    String(d.id).includes(termo) ||
    d.lancamentos_ids.some(id => id.toLowerCase().includes(termo))
  );
  const formatarDataBR = (iso: string) => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—';

  const toggleSelecao = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selecionarTodos = () => {
    setSelectedIds(lancamentosNoPeriodo.map(l => l.id));
  };

  const limparSelecao = () => setSelectedIds([]);

  return (
    <div id="documentos-view" className="space-y-6">
      {/* Top section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans flex items-center gap-2">
            Geração de Documentos (DDR / OS)
          </h1>
          <p className="text-sm text-on-surface-variant">
            Gerador automático e fusão de dados operacionais com o Ecoponto de destino de pneus.
          </p>
        </div>
      </div>

      {/* Left and Right splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Selection panel */}
        <div className="bg-white border border-outline-variant rounded-lg p-5 no-print space-y-5">
          <div className="flex items-center gap-2 border-b border-outline-variant pb-2">
            <Settings className="text-industrial-blue-deep" size={16} />
            <h3 className="text-xs font-bold font-mono text-outline uppercase tracking-wider">
              Parâmetros de Geração
            </h3>
          </div>

          {/* Selector 1: Cliente/Prefeitura com busca (lupa) */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-on-surface uppercase font-sans">
              Cliente / Prefeitura
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-outline pointer-events-none">
                <Search size={13} />
              </span>
              <input
                type="text"
                value={buscaGerador}
                onChange={(e) => setBuscaGerador(e.target.value)}
                placeholder="Buscar gerador..."
                className="w-full bg-slate-50 border border-outline-variant rounded p-2 pl-8 text-xs focus:outline-none focus:border-industrial-blue-deep"
              />
            </div>
            <select 
              value={selectedGeradorName}
              onChange={(e) => {
                setSelectedGeradorName(e.target.value);
                setSelectedIds([]);
                // Also select the first launch of this city
                const match = lancamentos.find(l => l.dados_entidade_geradora.razao_social === e.target.value);
                if (match) setSelectedLancamentoId(match.id);
              }}
              className="w-full bg-slate-50 border border-outline-variant rounded p-2 text-sm focus:outline-none"
            >
              {geradoresFiltrados.length > 0 ? (
                geradoresFiltrados.map((g) => (
                  <option key={g.cnpj} value={g.razao_social}>
                    {g.razao_social}
                  </option>
                ))
              ) : (
                <option value="">Nenhum gerador encontrado</option>
              )}
            </select>
          </div>

          {/* Selector 2: Filtro de Período */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-on-surface uppercase font-sans flex items-center gap-1.5">
              <CalendarRange size={12} /> Período de Pesquisa
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-outline uppercase">De:</label>
                <input 
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="w-full bg-slate-50 border border-outline-variant rounded p-2 text-xs focus:outline-none focus:border-industrial-blue-deep"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-outline uppercase">Até:</label>
                <input 
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="w-full bg-slate-50 border border-outline-variant rounded p-2 text-xs focus:outline-none focus:border-industrial-blue-deep"
                />
              </div>
            </div>
            {(dataInicio || dataFim) && (
              <button
                onClick={() => { setDataInicio(''); setDataFim(''); }}
                className="text-[10px] font-semibold text-automation-azure hover:underline cursor-pointer"
              >
                Limpar período (mostrar todo o histórico)
              </button>
            )}
          </div>

          {/* Selector 3: Lançamentos flagados */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-on-surface uppercase font-sans flex justify-between items-center">
              <span className="flex items-center gap-1.5"><ListChecks size={12} /> Lançamentos Detectados</span>
              <span className="text-[10px] font-mono font-bold bg-industrial-blue-deep text-white px-2 py-0.5 rounded">
                {lancamentosNoPeriodo.length} itens
              </span>
            </label>

            <div className="flex gap-2">
              <button
                onClick={selecionarTodos}
                disabled={lancamentosNoPeriodo.length === 0}
                className="flex-1 text-[10px] font-bold text-industrial-blue-deep border border-industrial-blue-deep/40 hover:bg-blue-50 rounded px-2 py-1 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Marcar todos
              </button>
              <button
                onClick={limparSelecao}
                disabled={selectedIds.length === 0}
                className="flex-1 text-[10px] font-bold text-outline border border-outline-variant hover:bg-slate-50 rounded px-2 py-1 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Desmarcar
              </button>
            </div>
            
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {lancamentosNoPeriodo.length > 0 ? (
                lancamentosNoPeriodo.map((l) => (
                  <div 
                    key={l.id}
                    onClick={() => toggleSelecao(l.id)}
                    className={`p-3 border rounded text-xs cursor-pointer transition flex items-start gap-2 ${
                      selectedIds.includes(l.id) 
                      ? 'bg-blue-50 border-automation-azure text-on-surface' 
                      : 'bg-white border-outline-variant hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(l.id)}
                      onChange={() => toggleSelecao(l.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-0.5 cursor-pointer accent-[#2A5F81]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between font-bold mb-1">
                        <span>{l.id}</span>
                        <span>{l.dados_entrada.data}</span>
                      </div>
                      <p className="truncate text-on-surface-variant">Lote: {l.dados_entrada.observacao || 'Sem obs'}</p>
                      <div className="flex justify-between items-center mt-2 font-mono text-[10px] text-outline pt-1.5 border-t border-dotted">
                        <span>{l.dados_entrada.peso_ton.toFixed(3)} Ton</span>
                        <span className="text-success-green font-bold">PESADO</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-on-surface-variant italic py-4 text-center">
                  Nenhum lançamento no período informado.
                </p>
              )}
            </div>

            {/* Resumo da seleção */}
            <div className="bg-slate-50 border border-outline-variant rounded p-2 flex items-center gap-2">
              <ClipboardList size={13} className="text-industrial-blue-deep shrink-0" />
              <span className="text-[10px] font-mono text-on-surface-variant leading-tight">
                {registrosSelecionados.length > 0 
                  ? `${registrosSelecionados.length} lançamento(s) no documento • ${pesoTotalSelecionado.toFixed(3)} Ton`
                  : 'Nenhum marcado — documento exibe o lançamento ativo.'}
              </span>
            </div>
          </div>

          {/* Selector 4: Tipo de Resíduo — removido. Agora é classificado em cada lançamento no Lançamento Diário. */}
        </div>

        {/* Right Preview Panel */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Doc types selection bar */}
          <div className="bg-white border border-outline-variant p-2 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-3 no-print">
            <div className="flex bg-slate-100 p-1 rounded gap-1 w-full sm:w-auto">
              <button 
                onClick={() => setActiveDocType('DDR')}
                className={`flex-1 sm:flex-none text-xs font-bold py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeDocType === 'DDR' ? 'bg-white text-industrial-blue-deep shadow' : 'text-outline hover:text-on-surface'
                }`}
              >
                Declaração Destinação (D.D.R.)
              </button>
              <button 
                onClick={() => setActiveDocType('OS')}
                className={`flex-1 sm:flex-none text-xs font-bold py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeDocType === 'OS' ? 'bg-white text-industrial-blue-deep shadow' : 'text-outline hover:text-on-surface'
                }`}
              >
                Ordem de Serviço & Orçamento
              </button>
              <button 
                onClick={() => setActiveDocType('HISTORICO')}
                className={`flex-1 sm:flex-none text-xs font-bold py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeDocType === 'HISTORICO' ? 'bg-white text-industrial-blue-deep shadow' : 'text-outline hover:text-on-surface'
                }`}
              >
                Histórico de Emissões
              </button>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {activeDocType !== 'HISTORICO' && (
                (activeDocType === 'DDR' ? emissaoDdr : emissaoOs) ? (
                  <span className="text-[10px] font-mono font-bold bg-green-50 text-success-green border border-green-200 px-2 py-1.5 rounded uppercase whitespace-nowrap">
                    {activeDocType === 'DDR' 
                      ? `Emitido: DDR ${emissaoDdr!.id}/${String(emissaoDdr!.ano).slice(-2)}` 
                      : `Emitido: OS ${emissaoOs}`}
                  </span>
                ) : (
                  <button 
                    onClick={handleEmitirClick}
                    disabled={emitindo}
                    className="flex items-center justify-center gap-1 bg-success-green hover:bg-opacity-90 text-white text-xs font-bold py-1.5 px-3 rounded transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Registra o documento no histórico e atribui o número definitivo"
                  >
                    <FilePlus2 size={14} />
                    <span>{emitindo ? 'Emitindo...' : 'Emitir & Registrar'}</span>
                  </button>
                )
              )}
              {activeDocType !== 'HISTORICO' && (
                <button 
                  onClick={() => handleCopyToClipboard(activeDocType === 'DDR' ? ddrMarkdown : osMarkdown)}
                  className="flex items-center justify-center gap-1 border border-outline-variant hover:bg-slate-50 text-on-surface text-xs font-semibold py-1.5 px-3 rounded transition cursor-pointer"
                  title="Copiar Texto"
                >
                  {copiado ? <Check size={14} className="text-success-green" /> : <Copy size={14} />}
                  <span>{copiado ? 'Copiado!' : 'Copiar'}</span>
                </button>
              )}
              {activeDocType !== 'HISTORICO' && (
                <button 
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-1 bg-industrial-blue-deep hover:bg-opacity-95 text-white text-xs font-bold py-1.5 px-3 rounded transition cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Imprimir / PDF</span>
                </button>
              )}
            </div>
          </div>

          {/* Actual Document Sheet */}
          <div className="print-area bg-white border border-outline-variant rounded-lg shadow-sm p-8 sm:p-12 min-h-[640px] font-sans text-sm relative text-slate-800 leading-relaxed">
            {/* IF DDR SELECTED */}
            {activeDocType === 'DDR' && (
              <div className="space-y-6">
                {/* Header block */}
                <div className="border-2 border-slate-900 p-4 flex justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/logo-ciclonew.png"
                      alt="Ciclonew Reciclagem Ltda."
                      className="h-16 w-auto object-contain"
                    />
                    <div className="border-l border-slate-300 pl-3">
                      <div className="font-bold text-xs font-mono uppercase tracking-widest text-slate-500">ECOPONTO GUAXUPÉ</div>
                      <div className="font-bold text-sm text-slate-900">CICLONEW RECICLAGEM LTDA.</div>
                    </div>
                  </div>
                  <div className="text-right border-l-2 border-slate-900 pl-4">
                    <h2 className="font-bold text-sm text-slate-900 tracking-tight uppercase">DECLARAÇÃO DE DESTINAÇÃO</h2>
                    <h2 className="font-bold text-sm text-slate-900 tracking-tight uppercase">DE RESÍDUOS (D.D.R.)</h2>
                    <div className="font-mono text-xs font-semibold text-slate-700 mt-1">
                      {emissaoDdr 
                        ? `D.D.R. Nº ${emissaoDdr.id}/${String(emissaoDdr.ano).slice(-2)}`
                        : 'PRÉ-VISUALIZAÇÃO — não emitido'}
                    </div>
                  </div>
                </div>

                {/* Section 1: Entidade Geradora */}
                <div className="space-y-2">
                  <h4 className="bg-slate-900 text-white font-bold text-xs py-1 px-2.5 uppercase tracking-wider font-mono">
                    ENTIDADE GERADORA
                  </h4>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    <div><b>RAZÃO SOCIAL:</b> {primeiroRegistro.dados_entidade_geradora.razao_social}</div>
                    <div><b>ENDEREÇO:</b> {primeiroRegistro.dados_entidade_geradora.endereco} <b>Bairro:</b> {primeiroRegistro.dados_entidade_geradora.bairro} <b>MUNICÍPIO:</b> {municipioClienteNormalizado} <b>CEP:</b> {primeiroRegistro.dados_entidade_geradora.cep}</div>
                    <div><b>CNPJ:</b> {primeiroRegistro.dados_entidade_geradora.cnpj} | <b>Inscrição Estadual:</b> {primeiroRegistro.dados_entidade_geradora.inscricao_estadual}</div>
                  </div>
                </div>

                {/* Section 2: Entidade Receptora */}
                <div className="space-y-2">
                  <h4 className="bg-slate-900 text-white font-bold text-xs py-1 px-2.5 uppercase tracking-wider font-mono">
                    ENTIDADE RECEPTORA
                  </h4>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    <div><b>RAZÃO SOCIAL:</b> {receptor.razao_social}</div>
                    <div><b>ENDEREÇO:</b> {receptor.endereco}</div>
                    <div><b>BAIRRO:</b> {receptor.bairro} <b>MUNICÍPIO:</b> {receptor.municipio} - {receptor.estado} <b>CEP:</b> {receptor.cep}</div>
                    <div><b>CNPJ:</b> {receptor.cnpj} | <b>CADASTRO NA CETESB:</b> {receptor.cadastro_cetesb}</div>
                    <div><b>LICENÇA DE OPERAÇÃO:</b> {receptor.licenca_operacao} | <b>CADASTRO TÉCNICO FEDERAL – IBAMA:</b> {receptor.ctf_ibama}</div>
                  </div>
                </div>

                {/* Section 3: Descrição resíduos (uma linha por lançamento + total) */}
                <div className="space-y-2">
                  <h4 className="bg-slate-900 text-white font-bold text-xs py-1 px-2.5 uppercase tracking-wider font-mono">
                    DESCRIÇÃO DOS RESÍDUOS / DESTINAÇÕES EFETUADAS
                  </h4>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full border border-slate-300 border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 text-left">
                          <th className="p-2 border-r border-slate-300">DENOMINAÇÃO</th>
                          <th className="p-2 border-r border-slate-300">DATA DA COLETA</th>
                          <th className="p-2 border-r border-slate-300">QUANTIDADE</th>
                          <th className="p-2 border-r border-slate-300">UNIDADE MEDIDA</th>
                          <th className="p-2">TICKET</th>
                        </tr>
                      </thead>
                      <tbody>
                        {baseRecords.map((l, idx) => (
                          <tr key={l.id} className={idx % 2 === 1 ? 'bg-slate-50' : ''}>
                            <td className="p-2 border-r border-slate-300 font-bold">{l.dados_entrada.tipo_residuo || 'Pneus Inservíveis - Classe IIA'}</td>
                            <td className="p-2 border-r border-slate-300">{l.dados_entrada.data}</td>
                            <td className="p-2 border-r border-slate-300 font-bold">{l.dados_entrada.peso_ton.toFixed(3)}</td>
                            <td className="p-2 border-r border-slate-300">TONELADAS</td>
                            <td className="p-2 font-mono">{l.dados_entrada.ticket_pesagem_entrada}</td>
                          </tr>
                        ))}
                        <tr className="bg-slate-100 font-bold">
                          <td colSpan={2} className="p-2 text-right border-r border-slate-300">TOTAL ({baseRecords.length} lançamento{baseRecords.length > 1 ? 's' : ''}):</td>
                          <td className="p-2 border-r border-slate-300 text-slate-900">{pesoTotal.toFixed(3)}</td>
                          <td colSpan={2} className="p-2 text-slate-700">TONELADAS</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section 4: Declaration text */}
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <p className="text-xs text-justify leading-relaxed indent-8">
                    A <b>{receptor.razao_social}</b>, inscrita no CNPJ n.º <b>{receptor.cnpj}</b>, DECLARA, para os devidos fins, que os resíduos acima descritos, provenientes da <b>{primeiroRegistro.dados_entidade_geradora.razao_social}</b>, foram destinados adequadamente de acordo com as legislações e normas ambientais.
                  </p>
                  
                  <div className="text-right text-xs pt-2">
                    {receptor.municipio}, {dataColetaExtensa}.
                  </div>
                </div>

                {/* Section 5: Signatures */}
                <div className="grid grid-cols-2 gap-8 pt-12 text-center text-xs">
                  <div className="space-y-1 pt-8 border-t border-slate-400">
                    <p className="font-bold">Mauricio Pessini Jr.</p>
                    <p className="text-slate-500">Gestor de Meio Ambiente / Ecoponto</p>
                    <p className="font-mono text-[9px] text-slate-400">CICLONEW RECICLAGEM LTDA.</p>
                  </div>
                  <div className="space-y-1 pt-8 border-t border-slate-400">
                    <p className="font-bold">{primeiroRegistro.parametros_financeiros.nome_engenheiro_prefeitura}</p>
                    <p className="text-slate-500">Responsável Técnico / Fiscalizador</p>
                    <p className="font-mono text-[9px] text-slate-400">{primeiroRegistro.dados_entidade_geradora.razao_social}</p>
                  </div>
                </div>
              </div>
            )}

            {/* IF OS SELECTED */}
            {activeDocType === 'OS' && (
              <div className="space-y-6 text-slate-800">
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <img
                      src="/logo-ciclonew.png"
                      alt="Ciclonew Reciclagem Ltda."
                      className="h-12 w-auto object-contain"
                    />
                    <div>
                      <h2 className="text-xl font-bold font-mono tracking-tight uppercase">ORDEM DE SERVIÇO E ORÇAMENTO</h2>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest font-mono">CICLONEW RECICLAGEM & ECOPONTO GUAXUPÉ</p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div><b>Data de Emissão:</b> {registroMaisRecente.dados_entrada.data}</div>
                    <div><b>OS N°:</b> {emissaoOs ? `OS ${emissaoOs}` : 'PRÉ-VISUALIZAÇÃO'}</div>
                  </div>
                </div>

                {/* Section 1: Prestador */}
                <div className="space-y-1.5 text-xs">
                  <span className="font-mono font-bold text-[10px] text-slate-400 block tracking-wider uppercase">PRESTADOR</span>
                  <div><b>Razão Social:</b> {receptor.razao_social}</div>
                  <div><b>CNPJ:</b> {receptor.cnpj} | <b>Endereço:</b> {receptor.endereco}</div>
                  <div><b>Logística:</b> Mauricio Pessini Jr. (ecopontoguaxupe@gallopneus.com.br) | (35) 99156-9206</div>
                </div>

                {/* Section 2: Cliente */}
                <div className="space-y-1.5 text-xs bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-mono font-bold text-[10px] text-slate-400 block tracking-wider uppercase">DADOS DO CLIENTE (GERADOR)</span>
                  <div className="grid grid-cols-2 gap-y-1">
                    <div><b>Responsável Técnico:</b> {primeiroRegistro.parametros_financeiros.nome_engenheiro_prefeitura}</div>
                    <div><b>Razão Social:</b> {primeiroRegistro.dados_entidade_geradora.razao_social}</div>
                    <div><b>E-mail:</b> {primeiroRegistro.parametros_financeiros.email_engenheiro}</div>
                    <div><b>CNPJ:</b> {primeiroRegistro.dados_entidade_geradora.cnpj}</div>
                    <div><b>Tel:</b> {primeiroRegistro.parametros_financeiros.telefone_engenheiro}</div>
                    <div><b>Endereço:</b> {primeiroRegistro.dados_entidade_geradora.endereco}, {primeiroRegistro.dados_entidade_geradora.bairro}, {municipioClienteNormalizado}</div>
                  </div>
                </div>

                {/* Section 3: Products / Services */}
                <div className="space-y-2">
                  <span className="font-mono font-bold text-[10px] text-slate-400 block tracking-wider uppercase">PRODUTOS E SERVIÇOS</span>
                  <table className="w-full text-xs border border-slate-300 border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 text-left font-bold">
                        <th className="p-2 border-r border-slate-300">Qtd</th>
                        <th className="p-2 border-r border-slate-300">Descrição do Item</th>
                        <th className="p-2 border-r border-slate-300 text-right">Valor por Tonelada</th>
                        <th className="p-2 text-right">VALOR FINAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border-r border-slate-300 font-bold font-mono">{pesoTotal.toFixed(3)} Ton.</td>
                        <td className="p-2 border-r border-slate-300">Coleta, destinação e reciclagem de Pneus Inservíveis e artefatos de borracha. ({baseRecords.length} lançamento(s) agregado(s))</td>
                        <td className="p-2 border-r border-slate-300 text-right font-mono">{formatarMoeda(primeiroRegistro.parametros_financeiros.valor_por_tonelada)}</td>
                        <td className="p-2 text-right font-bold font-mono text-slate-900">{formatarMoeda(valorFinalCalculado)}</td>
                      </tr>
                      <tr className="bg-slate-50 font-bold border-t border-slate-300 text-sm">
                        <td colSpan={3} className="p-2 text-right border-r border-slate-300">VALOR TOTAL DO ORÇAMENTO:</td>
                        <td className="p-2 text-right text-slate-900 font-mono">{formatarMoeda(valorFinalCalculado)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Section 4: Observações */}
                <div className="space-y-1 text-xs">
                  <span className="font-mono font-bold text-[10px] text-slate-400 block tracking-wider uppercase">OBSERVAÇÕES IMPORTANTES</span>
                  <ul className="list-disc pl-4 space-y-0.5 leading-relaxed text-slate-600">
                    <li>Orçamento calculado com base em tonelagem métrica líquida e análise logística de deslocamento.</li>
                    <li>Validade da proposta: <b>7 dias</b> a partir da data de emissão ({registroMaisRecente.dados_entrada.data}).</li>
                    <li>Tickets de Pesagem Vinculados: <b className="font-mono text-slate-900">{todosTickets.join(', ')}</b>.</li>
                  </ul>
                </div>

                {/* Footer sign */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
                  <div className="pt-6 border-t border-slate-300">
                    <p className="font-bold">Ecoponto Guaxupé / Ciclonew Reciclagem</p>
                    <p className="text-slate-400">Autorizador Comercial</p>
                  </div>
                  <div className="pt-6 border-t border-slate-300">
                    <p className="font-bold">Prefeitura Contratante</p>
                    <p className="text-slate-400">Aceito do Orçamento</p>
                  </div>
                </div>
              </div>
            )}

            {/* HISTÓRICO DE EMISSÕES */}
            {activeDocType === 'HISTORICO' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <History size={16} className="text-industrial-blue-deep" />
                    <h3 className="font-bold font-mono text-xs uppercase text-slate-700 tracking-wider">
                      Registro de Documentos Emitidos
                    </h3>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 text-outline" size={14} />
                    <input
                      type="text"
                      placeholder="Buscar por gerador, nº ou lançamento..."
                      value={buscaHistorico}
                      onChange={(e) => setBuscaHistorico(e.target.value)}
                      className="pl-8 pr-3 py-2 text-xs bg-white border border-outline-variant rounded w-full sm:w-64 focus:outline-none focus:border-industrial-blue-deep"
                    />
                  </div>
                </div>

                {/* Tabela DDR */}
                <div className="space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 font-mono">
                    Declarações de Destinação de Resíduos (D.D.R.)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border border-slate-200 border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                          <th className="p-2 border-r border-slate-200">Nº DOCUMENTO</th>
                          <th className="p-2 border-r border-slate-200">EMISSÃO</th>
                          <th className="p-2 border-r border-slate-200">GERADOR</th>
                          <th className="p-2 border-r border-slate-200 text-right">PESO TOTAL</th>
                          <th className="p-2 border-r border-slate-200">LANÇAMENTOS</th>
                          <th className="p-2">PERÍODO PESQUISADO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ddrFiltrados.length > 0 ? (
                          ddrFiltrados.map((d) => (
                            <tr key={d.id} className="border-b border-slate-200 hover:bg-slate-50">
                              <td className="p-2 border-r border-slate-200 font-mono font-bold text-industrial-blue-deep whitespace-nowrap">
                                DDR {d.id}/{String(d.ano).slice(-2)}
                              </td>
                              <td className="p-2 border-r border-slate-200 whitespace-nowrap">{formatarDataBR(d.data_emissao)}</td>
                              <td className="p-2 border-r border-slate-200">{d.gerador_razao_social}</td>
                              <td className="p-2 border-r border-slate-200 text-right font-mono font-bold">{d.peso_total.toFixed(3)} T</td>
                              <td className="p-2 border-r border-slate-200 font-mono text-[10px]">{d.lancamentos_ids.join(', ') || '—'}</td>
                              <td className="p-2 text-[10px] font-mono whitespace-nowrap">
                                {d.periodo_inicio || '—'} → {d.periodo_fim || '—'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-6 text-center italic text-slate-400">
                              Nenhuma DDR registrada ainda. Emita um documento na aba D.D.R.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tabela OS */}
                <div className="space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 font-mono">
                    Ordens de Serviço e Orçamento (OS)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border border-slate-200 border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                          <th className="p-2 border-r border-slate-200">Nº DOCUMENTO</th>
                          <th className="p-2 border-r border-slate-200">EMISSÃO</th>
                          <th className="p-2 border-r border-slate-200">GERADOR</th>
                          <th className="p-2 border-r border-slate-200 text-right">PESO TOTAL</th>
                          <th className="p-2 border-r border-slate-200 text-right">VALOR TOTAL</th>
                          <th className="p-2">LANÇAMENTOS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {osFiltrados.length > 0 ? (
                          osFiltrados.map((d) => (
                            <tr key={d.id} className="border-b border-slate-200 hover:bg-slate-50">
                              <td className="p-2 border-r border-slate-200 font-mono font-bold text-industrial-blue-deep whitespace-nowrap">
                                OS {d.id}
                              </td>
                              <td className="p-2 border-r border-slate-200 whitespace-nowrap">{formatarDataBR(d.data_emissao)}</td>
                              <td className="p-2 border-r border-slate-200">{d.gerador_razao_social}</td>
                              <td className="p-2 border-r border-slate-200 text-right font-mono font-bold">{d.peso_total.toFixed(3)} T</td>
                              <td className="p-2 border-r border-slate-200 text-right font-mono font-bold">{formatarMoeda(d.valor_total)}</td>
                              <td className="p-2 font-mono text-[10px]">{d.lancamentos_ids.join(', ') || '—'}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-6 text-center italic text-slate-400">
                              Nenhuma OS registrada ainda. Emita um documento na aba Ordem de Serviço.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
