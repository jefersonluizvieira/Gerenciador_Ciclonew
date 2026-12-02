/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Search, 
  Plus, 
  Trash2, 
  Mail, 
  Phone, 
  CheckCircle,
  Clock,
  UserCheck,
  User,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Globe,
  RefreshCw,
  MapPin,
  FileText
} from 'lucide-react';
import { DadosEntidadeGeradora, UsuarioAutenticado, PermissoesPerfil, Motorista } from '../types';
import { PARAMETROS_FINANCEIROS_PADRAO } from '../initialData';

interface CadastrosProps {
  geradores: DadosEntidadeGeradora[];
  motoristas: Motorista[];
  onAddGerador: (novo: DadosEntidadeGeradora, engenheiroName: string, email: string, telefone: string, valorTon: number) => void;
  onEditGerador: (cnpj: string, atualizado: DadosEntidadeGeradora, engenheiroName: string, email: string, telefone: string, valorTon: number) => void;
  onDeleteGerador: (cnpj: string) => void;
  onAddMotorista: (novo: Motorista) => void;
  onEditMotorista: (id: string, atualizado: Motorista) => void;
  onDeleteMotorista: (id: string) => void;
  usuarioLogado: UsuarioAutenticado | null;
  permissoes: PermissoesPerfil;
}

export const Cadastros: React.FC<CadastrosProps> = ({ 
  geradores, 
  motoristas,
  onAddGerador, 
  onEditGerador,
  onDeleteGerador,
  onAddMotorista,
  onEditMotorista,
  onDeleteMotorista,
  usuarioLogado,
  permissoes
}) => {
  // Abas: geradores | motoristas
  const [activeSubTab, setActiveSubTab] = useState<'geradores' | 'motoristas'>('geradores');

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for new associate/prefeitura
  const [razaoSocial, setRazaoSocial] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [endereco, setEndereco] = useState('');
  const [bairro, setBairro] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [estado, setEstado] = useState('SP');
  const [cep, setCep] = useState('');
  const [inscricaoEstadual, setInscricaoEstadual] = useState('ISENTO');

  // Parameters
  const [nomeEng, setNomeEng] = useState('');
  const [emailEng, setEmailEng] = useState('');
  const [telEng, setTelEng] = useState('');
  const [valorPorTon, setValorPorTon] = useState<number>(200);

  // Edit states for gerador
  const [editingGerador, setEditingGerador] = useState<DadosEntidadeGeradora | null>(null);
  const [editNomeEng, setEditNomeEng] = useState('');
  const [editEmailEng, setEditEmailEng] = useState('');
  const [editTelEng, setEditTelEng] = useState('');
  const [editValorPorTon, setEditValorPorTon] = useState<number>(200);

  // Form states for new motorista
  const [motoristaNome, setMotoristaNome] = useState('');
  const [motoristaCnh, setMotoristaCnh] = useState('');
  const [motoristaTelefone, setMotoristaTelefone] = useState('');
  const [motoristaEmail, setMotoristaEmail] = useState('');
  const [motoristaAtivo, setMotoristaAtivo] = useState(true);

  // Edit states for motorista
  const [editingMotoristaId, setEditingMotoristaId] = useState<string | null>(null);
  const [editMotoristaNome, setEditMotoristaNome] = useState('');
  const [editMotoristaCnh, setEditMotoristaCnh] = useState('');
  const [editMotoristaTelefone, setEditMotoristaTelefone] = useState('');
  const [editMotoristaEmail, setEditMotoristaEmail] = useState('');
  const [editMotoristaAtivo, setEditMotoristaAtivo] = useState(true);

  // API Integration Loaders
  const [loadingCnpj, setLoadingCnpj] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page to 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Advanced search on ALL textual columns
  const filteredGeradores = geradores.filter(g => {
    const query = searchQuery.toLowerCase();
    const fin: any = PARAMETROS_FINANCEIROS_PADRAO[g.razao_social] || {};
    const textFields = [
      g.razao_social,
      g.cnpj,
      g.endereco || '',
      g.bairro || '',
      g.municipio,
      g.estado,
      g.cep || '',
      g.inscricao_estadual || '',
      fin.nome_engenheiro_prefeitura || '',
      fin.email_engenheiro || '',
      fin.telefone_engenheiro || ''
    ].map(f => f.toLowerCase());
    
    return textFields.some(f => f.includes(query));
  });

  // Pagination calculations
  const totalItems = filteredGeradores.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedGeradores = filteredGeradores.slice(startIndex, startIndex + itemsPerPage);

  // API Integration 1: ws CNPJ fetcher
  const handleFetchCnpj = async () => {
    const cleanCnpj = cnpj.replace(/\D/g, '');
    if (!cleanCnpj || cleanCnpj.length !== 14) {
      alert("Por favor, digite um CNPJ válido com 14 dígitos.");
      return;
    }
    setLoadingCnpj(true);
    try {
      const response = await fetch(`https://publica.cnpj.ws/cnpj/${cleanCnpj}`);
      if (!response.ok) {
        throw new Error(`Erro na API: Código ${response.status}`);
      }
      const data = await response.json();
      if (data) {
        setRazaoSocial(data.razao_social || data.estabelecimento?.nome_fantasia || '');
        
        const logradouro = data.estabelecimento?.logradouro || '';
        const numero = data.estabelecimento?.numero || '';
        const complemento = data.estabelecimento?.complemento || '';
        const fullAddress = `${logradouro}${numero ? ', ' + numero : ''}${complemento ? ' - ' + complemento : ''}`;
        setEndereco(fullAddress);
        
        setBairro(data.estabelecimento?.bairro || '');
        setCep(data.estabelecimento?.cep || '');
        setMunicipio(data.estabelecimento?.cidade?.nome || '');
        setEstado(data.estabelecimento?.estado?.sigla || 'SP');
      }
    } catch (err: any) {
      console.error(err);
      alert(`[API CNPJ] Falha ao buscar dados: ${err.message}. Digite os campos manualmente.`);
    } finally {
      setLoadingCnpj(false);
    }
  };

  // API Integration 2: Busca por CEP (Correios) with Bearer token & fallback
  const handleFetchCep = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (!cleanCep || cleanCep.length !== 8) {
      alert("Por favor, insira um CEP válido com 8 dígitos.");
      return;
    }
    setLoadingCep(true);
    try {
      const response = await fetch(`https://api.correios.com.br/cep/v2/enderecos/${cleanCep}`, {
        headers: {
          'Authorization': 'Bearer CORREIOS_FICTITIOUS_TOKEN_2026'
        }
      });
      if (response.status === 401) {
        throw new Error("401 (Não Autorizado - Token Bearer Fictício/Expirado)");
      }
      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data) {
        setEndereco(data.logradouro || '');
        setBairro(data.bairro || '');
        setMunicipio(data.localidade || data.municipio || '');
        setEstado(data.uf || 'SP');
      }
    } catch (err: any) {
      console.error(err);
      alert(
        `[API Correios] ${err.message || 'Erro de conexão ou CORS'}.\n\n` +
        `O token Bearer da requisição é fictício para este ambiente. ` +
        `Para demonstrar a funcionalidade, autopreecheremos com dados de exemplo.`
      );
      
      // Fallback pre-population
      if (cleanCep.startsWith('13760')) {
        setEndereco('Avenida Souza Queiroz, 44');
        setBairro('Centro');
        setMunicipio('Tapiratiba');
        setEstado('SP');
      } else if (cleanCep.startsWith('37800')) {
        setEndereco('Avenida Conde Ribeiro do Valle, 113');
        setBairro('Centro');
        setMunicipio('Guaxupé');
        setEstado('MG');
      } else if (cleanCep.startsWith('13730')) {
        setEndereco('Rua XV de Novembro, 360');
        setBairro('Centro');
        setMunicipio('Mococa');
        setEstado('SP');
      } else {
        setEndereco('Rodovia Federal de Logística, S/N');
        setBairro('Área Rural');
        setMunicipio('São José do Rio Pardo');
        setEstado('SP');
      }
    } finally {
      setLoadingCep(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!razaoSocial || !cnpj || !municipio || !nomeEng) {
      alert("Por favor, preencha os dados obrigatórios.");
      return;
    }

    const novo: DadosEntidadeGeradora = {
      razao_social: razaoSocial,
      cnpj,
      endereco,
      bairro,
      municipio,
      estado,
      cep,
      inscricao_estadual: inscricaoEstadual
    };

    onAddGerador(novo, nomeEng, emailEng, telEng, Number(valorPorTon));
    
    // Clear form
    setRazaoSocial('');
    setCnpj('');
    setEndereco('');
    setBairro('');
    setMunicipio('');
    setEstado('SP');
    setCep('');
    setInscricaoEstadual('ISENTO');
    setNomeEng('');
    setEmailEng('');
    setTelEng('');
    setValorPorTon(200);
    setShowAddForm(false);
  };

  // --- Handlers: Editar Gerador ---

  const handleOpenEditGerador = (g: DadosEntidadeGeradora) => {
    const fin: any = PARAMETROS_FINANCEIROS_PADRAO[g.razao_social] || {};
    setEditingGerador(g);
    // Popular os campos do formulário com os dados atuais
    setRazaoSocial(g.razao_social);
    setCnpj(g.cnpj);
    setEndereco(g.endereco || '');
    setBairro(g.bairro || '');
    setMunicipio(g.municipio);
    setEstado(g.estado);
    setCep(g.cep || '');
    setInscricaoEstadual(g.inscricao_estadual || 'ISENTO');
    // Parâmetros financeiros
    setEditNomeEng(fin.nome_engenheiro_prefeitura || '');
    setEditEmailEng(fin.email_engenheiro || '');
    setEditTelEng(fin.telefone_engenheiro || '');
    setEditValorPorTon(fin.valor_por_tonelada || 200);
  };

  const handleEditGeradorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGerador) return;

    const atualizado: DadosEntidadeGeradora = {
      ...editingGerador,
      razao_social: razaoSocial || editingGerador.razao_social,
      cnpj: cnpj || editingGerador.cnpj,
      endereco,
      bairro,
      municipio,
      estado,
      cep,
      inscricao_estadual: inscricaoEstadual
    };

    onEditGerador(
      editingGerador.cnpj,
      atualizado,
      editNomeEng,
      editEmailEng,
      editTelEng,
      Number(editValorPorTon)
    );

    setEditingGerador(null);
    setEditNomeEng('');
    setEditEmailEng('');
    setEditTelEng('');
    setEditValorPorTon(200);
  };

  // --- Handlers: Motorista ---

  const handleAddMotoristaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!motoristaNome || !motoristaCnh || !motoristaTelefone) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    const novo: Motorista = {
      id: `MOT-${Math.floor(1000 + Math.random() * 9000)}`,
      nome: motoristaNome,
      cnh: motoristaCnh,
      telefone: motoristaTelefone,
      email: motoristaEmail,
      ativo: motoristaAtivo
    };

    onAddMotorista(novo);
    setMotoristaNome('');
    setMotoristaCnh('');
    setMotoristaTelefone('');
    setMotoristaEmail('');
    setMotoristaAtivo(true);
  };

  const handleOpenEditMotorista = (m: Motorista) => {
    setEditingMotoristaId(m.id);
    setEditMotoristaNome(m.nome);
    setEditMotoristaCnh(m.cnh);
    setEditMotoristaTelefone(m.telefone);
    setEditMotoristaEmail(m.email);
    setEditMotoristaAtivo(m.ativo);
  };

  const handleEditMotoristaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMotoristaId) return;

    const atualizado: Motorista = {
      id: editingMotoristaId,
      nome: editMotoristaNome,
      cnh: editMotoristaCnh,
      telefone: editMotoristaTelefone,
      email: editMotoristaEmail,
      ativo: editMotoristaAtivo
    };

    onEditMotorista(editingMotoristaId, atualizado);
    setEditingMotoristaId(null);
    setEditMotoristaNome('');
    setEditMotoristaCnh('');
    setEditMotoristaTelefone('');
    setEditMotoristaEmail('');
    setEditMotoristaAtivo(true);
  };

  return (
    <div id="cadastros-view" className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans">
            Cadastro de Associados e Prefeituras
          </h1>
          <p className="text-sm text-on-surface-variant">
            Gerencie licenciamentos, receptores e entidades governamentais integradas à operação de reciclagem.
          </p>
        </div>
      </div>

      {/* Abas: Geradores | Motoristas */}
      <div className="flex border-b border-outline-variant mb-4">
        <button
          onClick={() => setActiveSubTab('geradores')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'geradores'
              ? 'border-industrial-blue-deep text-industrial-blue-deep bg-slate-50'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          <Building size={16} />
          <span>Prefeituras / Geradores</span>
        </button>
        <button
          onClick={() => setActiveSubTab('motoristas')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'motoristas'
              ? 'border-industrial-blue-deep text-industrial-blue-deep bg-slate-50'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          <User size={16} />
          <span>Motoristas</span>
        </button>
      </div>

      {/* Barra de ação: botão Novo conforme a aba ativa */}
      <div className="flex justify-end sm:justify-between items-start sm:items-center gap-3">
        {activeSubTab === 'geradores' && permissoes.gerenciarPrefeituras && (
          <button 
            id="cad-btn-novo-gerador"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-industrial-blue-deep hover:bg-opacity-95 text-white text-sm font-medium px-4 py-2 rounded-md transition-all shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            <span>{showAddForm ? 'Ocultar Formulário' : 'Novo Gerador / Prefeitura'}</span>
          </button>
        )}
        {activeSubTab === 'motoristas' && (
          <button 
            id="cad-btn-novo-motorista"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-industrial-blue-deep hover:bg-opacity-95 text-white text-sm font-medium px-4 py-2 rounded-md transition-all shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            <span>{showAddForm ? 'Ocultar Formulário' : 'Novo Motorista'}</span>
          </button>
        )}
      </div>

      {/* KPI Info Boxes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div id="cad-kpi-prefeituras" className="bg-white border border-outline-variant rounded-lg p-4 flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-industrial-blue-deep rounded">
            <Building size={18} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-outline uppercase block">Prefeituras</span>
            <span className="text-xl font-bold text-on-surface">{geradores.length} Cadastradas</span>
          </div>
        </div>

        <div id="cad-kpi-licencas" className="bg-white border border-outline-variant rounded-lg p-4 flex items-center gap-3">
          <div className="p-3 bg-green-50 text-success-green rounded">
            <CheckCircle size={18} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-outline uppercase block">Licenças Ativas</span>
            <span className="text-xl font-bold text-on-surface">128 Vigentes</span>
          </div>
        </div>

        <div id="cad-kpi-alertas" className="bg-white border border-outline-variant rounded-lg p-4 flex items-center gap-3">
          <div className="p-3 bg-orange-50 text-alert-orange rounded">
            <Clock size={18} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-outline uppercase block">Vencendo (30d)</span>
            <span className="text-xl font-bold text-on-surface">05 Alertas</span>
          </div>
        </div>

        <div id="cad-kpi-engenheiros" className="bg-white border border-outline-variant rounded-lg p-4 flex items-center gap-3">
          <div className="p-3 bg-purple-50 text-purple-700 rounded">
            <UserCheck size={18} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-outline uppercase block">Resp. Técnicos</span>
            <span className="text-xl font-bold text-on-surface">{geradores.length + 12} Engenheiros</span>
          </div>
        </div>
      </div>

      {/* Add Associated Prefeitura Form (só na aba Geradores) */}
      {showAddForm && activeSubTab === 'geradores' && (
        <div id="cad-add-form" className="bg-white border-2 border-automation-azure rounded-lg p-6 shadow-md">
          <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-4">
            <h3 className="text-lg font-bold text-on-surface font-sans flex items-center gap-2">
              <Building size={20} className="text-industrial-blue-deep" />
              <span>Adicionar Nova Prefeitura / Gerador Associado</span>
            </h3>
            <button 
              onClick={() => setShowAddForm(false)} 
              className="text-xs font-bold text-outline hover:underline cursor-pointer"
            >
              FECHAR
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* CNPJ integration search row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">CNPJ</label>
                <div className="flex gap-2">
                  <input 
                    id="cad-form-cnpj"
                    type="text" 
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="Ex: 45090123000102"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                  <button
                    id="cad-btn-busca-cnpj"
                    type="button"
                    onClick={handleFetchCnpj}
                    disabled={loadingCnpj}
                    className="bg-slate-100 hover:bg-slate-200 text-outline-variant hover:text-on-surface p-2.5 rounded border border-outline-variant transition cursor-pointer shrink-0 flex items-center justify-center"
                    title="Autopreencher por CNPJ"
                  >
                    <RefreshCw size={16} className={loadingCnpj ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-outline uppercase font-sans">Razão Social</label>
                <input 
                  id="cad-form-razao-social"
                  type="text" 
                  value={razaoSocial}
                  onChange={(e) => setRazaoSocial(e.target.value)}
                  placeholder="Prefeitura Municipal de..."
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>
            </div>

            {/* Address with CEP search row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">CEP</label>
                <div className="flex gap-2">
                  <input 
                    id="cad-form-cep"
                    type="text" 
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                    placeholder="Ex: 13760000"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  />
                  <button
                    id="cad-btn-busca-cep"
                    type="button"
                    onClick={handleFetchCep}
                    disabled={loadingCep}
                    className="bg-slate-100 hover:bg-slate-200 text-outline-variant hover:text-on-surface p-2.5 rounded border border-outline-variant transition cursor-pointer shrink-0 flex items-center justify-center"
                    title="Buscar por CEP"
                  >
                    <MapPin size={16} className={loadingCep ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-outline uppercase font-sans">Endereço Completo</label>
                <input 
                  id="cad-form-endereco"
                  type="text" 
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, Número, Complemento"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Bairro</label>
                <input 
                  id="cad-form-bairro"
                  type="text" 
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  placeholder="Centro"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>
            </div>

            {/* Tariffs and metadata row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-outline uppercase font-sans">Município de Atuação</label>
                <input 
                  id="cad-form-municipio"
                  type="text" 
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  placeholder="Ex: Tapiratiba"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Estado (UF)</label>
                <select 
                  id="cad-form-estado"
                  value={estado} 
                  onChange={(e) => setEstado(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                >
                  <option value="SP">São Paulo (SP)</option>
                  <option value="MG">Minas Gerais (MG)</option>
                  <option value="RJ">Rio de Janeiro (RJ)</option>
                  <option value="PR">Paraná (PR)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Inscrição Estadual</label>
                <input 
                  id="cad-form-ie"
                  type="text" 
                  value={inscricaoEstadual}
                  onChange={(e) => setInscricaoEstadual(e.target.value)}
                  placeholder="ISENTO"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>
            </div>

            {/* Engineer params section */}
            <div className="bg-slate-50 p-4 rounded border border-outline-variant space-y-4">
              <div className="flex justify-between items-center border-b border-dashed border-outline-variant pb-2">
                <h4 className="text-xs font-bold font-mono text-industrial-blue-deep uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck size={14} />
                  <span>Contato</span>
                </h4>
                <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-outline-variant text-[10px] font-mono">
                  <span>TARIFA AD-VALOREM</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Valor por Tonelada (R$)</label>
                  <input 
                    id="cad-form-valorton"
                    type="number" 
                    value={valorPorTon}
                    onChange={(e) => setValorPorTon(Number(e.target.value))}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure font-mono font-bold"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Responsável</label>
                  <input 
                    id="cad-form-nome-eng"
                    type="text" 
                    value={nomeEng}
                    onChange={(e) => setNomeEng(e.target.value)}
                    placeholder="Jean Engenheiro"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-outline uppercase font-sans flex items-center gap-1.5">
                    <Mail size={12} /> E-mail Técnico
                  </label>
                  <input 
                    id="cad-form-email-eng"
                    type="email" 
                    value={emailEng}
                    onChange={(e) => setEmailEng(e.target.value)}
                    placeholder="jean@prefeitura.sp.gov.br"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-outline uppercase font-sans flex items-center gap-1.5">
                    <Phone size={12} /> Telefone / WhatsApp
                  </label>
                  <input 
                    id="cad-form-tel-eng"
                    type="text" 
                    value={telEng}
                    onChange={(e) => setTelEng(e.target.value)}
                    placeholder="(19) 98877-6655"
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  />
                </div>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button 
                id="cad-btn-cancelar"
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm text-outline hover:bg-slate-100 rounded cursor-pointer border border-outline-variant"
              >
                Cancelar
              </button>
              <button 
                id="cad-btn-salvar"
                type="submit" 
                className="px-6 py-2 text-sm font-bold bg-automation-azure hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer"
              >
                Cadastrar Entidade
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Motorista Form (só na aba Motoristas) */}
      {showAddForm && activeSubTab === 'motoristas' && (
        <div id="cad-add-form-motorista" className="bg-white border-2 border-automation-azure rounded-lg p-6 shadow-md">
          <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-4">
            <h3 className="text-lg font-bold text-on-surface font-sans flex items-center gap-2">
              <User size={20} className="text-industrial-blue-deep" />
              <span>Cadastrar Novo Motorista</span>
            </h3>
            <button 
              onClick={() => setShowAddForm(false)} 
              className="text-xs font-bold text-outline hover:underline cursor-pointer"
            >
              FECHAR
            </button>
          </div>

          <form onSubmit={handleAddMotoristaSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Nome Completo</label>
                <input 
                  id="cad-form-motorista-nome"
                  type="text" 
                  value={motoristaNome}
                  onChange={(e) => setMotoristaNome(e.target.value)}
                  placeholder="Ex: Carlos Oliveira"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">CNH</label>
                <input 
                  id="cad-form-motorista-cnh"
                  type="text" 
                  value={motoristaCnh}
                  onChange={(e) => setMotoristaCnh(e.target.value)}
                  placeholder="Ex: 12345678901"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Telefone / WhatsApp</label>
                <input 
                  id="cad-form-motorista-tel"
                  type="text" 
                  value={motoristaTelefone}
                  onChange={(e) => setMotoristaTelefone(e.target.value)}
                  placeholder="(19) 99999-9999"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">E-mail (opcional)</label>
                <input 
                  id="cad-form-motorista-email"
                  type="email" 
                  value={motoristaEmail}
                  onChange={(e) => setMotoristaEmail(e.target.value)}
                  placeholder="carlos@empresa.com.br"
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Status</label>
                <select 
                  id="cad-form-motorista-ativo"
                  value={motoristaAtivo ? 'true' : 'false'}
                  onChange={(e) => setMotoristaAtivo(e.target.value === 'true')}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                id="cad-btn-cancelar-motorista"
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm text-outline hover:bg-slate-100 rounded cursor-pointer border border-outline-variant"
              >
                Cancelar
              </button>
              <button 
                id="cad-btn-salvar-motorista"
                type="submit" 
                className="px-6 py-2 text-sm font-bold bg-automation-azure hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer"
              >
                Cadastrar Motorista
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Listagem: Geradores (só na aba Geradores) */}
      {activeSubTab === 'geradores' && (
      <div className="bg-white border border-outline-variant rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant pb-4">
          <div className="relative w-full sm:w-96">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline">
              <Search size={16} />
            </span>
            <input 
              id="cad-search-input"
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por prefeitura, CNPJ, engenheiro, CEP, bairro..."
              className="w-full bg-slate-50 border border-outline-variant rounded pl-10 pr-4 py-2 text-sm focus:outline-none focus:bg-white focus:border-industrial-blue-deep"
            />
          </div>
          <div className="text-xs text-outline font-medium">
            <span>Exibindo {startIndex + 1} - {endIndex} de {totalItems} registros filtrados</span>
          </div>
        </div>

        {/* List of associates/prefeituras */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-outline-variant text-[11px] font-mono font-bold text-outline uppercase tracking-wider">
                <th className="py-3 px-4">Razão Social / Entidade</th>
                <th className="py-3 px-4">CNPJ</th>
                <th className="py-3 px-4">Município</th>
                <th className="py-3 px-4">Engenheiro Contato</th>
                <th className="py-3 px-4 text-right">Tarifa / Ton</th>
                <th className="py-3 px-4 text-center">Licenciamento</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm text-on-surface">
              {paginatedGeradores.length > 0 ? (
                paginatedGeradores.map((g, idx) => {
                  const fin = PARAMETROS_FINANCEIROS_PADRAO[g.razao_social] || {
                    valor_por_tonelada: 200,
                    nome_engenheiro_prefeitura: "Jean Engenheiro",
                    email_engenheiro: "jean@prefeitura.gov.br"
                  };

                  const licensingStatus = idx % 4 === 3 ? 'VENCIDA' : idx % 4 === 1 ? 'VENCENDO' : 'VIGENTE';

                  return (
                    <tr key={g.cnpj} className="hover:bg-slate-50 transition">
                      <td className="py-4 px-4 font-sans font-medium">
                        <div className="font-bold text-on-surface">{g.razao_social}</div>
                        <div className="text-[11px] text-outline font-mono mt-0.5">Setor: Meio Ambiente / Coleta Seletiva</div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs">{g.cnpj}</td>
                      <td className="py-4 px-4 font-medium text-on-surface">{g.municipio} - {g.estado}</td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-on-surface flex items-center gap-1.5">
                          <span className="w-6 h-6 rounded-full bg-industrial-blue-deep/10 text-industrial-blue-deep flex items-center justify-center text-xs font-mono font-bold">
                            {fin.nome_engenheiro_prefeitura.charAt(0)}
                          </span>
                          {fin.nome_engenheiro_prefeitura}
                        </div>
                        <div className="text-xs text-outline font-mono mt-0.5">{fin.email_engenheiro || 'sem e-mail'}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-industrial-blue-deep">
                        {fin.valor_por_tonelada.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-block text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded ${
                          licensingStatus === 'VIGENTE' ? 'bg-green-100 text-success-green' :
                          licensingStatus === 'VENCENDO' ? 'bg-amber-100 text-alert-orange' :
                          'bg-red-100 text-error-red'
                        }`}>
                          {licensingStatus}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {permissoes.gerenciarPrefeituras && (
                          <div className="flex justify-end gap-2">
                            <button 
                              id={`cad-edit-btn-${g.cnpj}`}
                              onClick={() => handleOpenEditGerador(g)}
                              className="text-industrial-blue-deep hover:text-industrial-blue-deep/80 p-1 rounded transition cursor-pointer"
                              title="Editar Cadastro"
                            >
                              <UserCheck size={16} />
                            </button>
                            <button 
                              id={`cad-delete-btn-${g.cnpj}`}
                              onClick={() => {
                                if (g.cnpj === "45.090.123/0001-02" || g.cnpj === "22.445.001/0001-15") {
                                  alert("Este é um cadastro padrão do sistema e não pode ser excluído para garantir a integridade dos modelos demonstrados.");
                                } else {
                                  if (confirm(`Deseja realmente excluir o cadastro de ${g.razao_social}?`)) {
                                    onDeleteGerador(g.cnpj);
                                  }
                                }
                              }}
                              className="text-outline hover:text-error-red p-1 rounded transition cursor-pointer"
                              title="Excluir Cadastro"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-on-surface-variant italic font-sans">
                    Nenhum cadastro de parceiro encontrado para os termos pesquisados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div id="cad-pagination" className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-outline-variant">
            <span className="text-xs text-outline font-sans">
              Página <b>{currentPage}</b> de <b>{totalPages}</b>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                id="cad-page-first"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-outline-variant text-outline hover:bg-slate-50 hover:text-on-surface transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Primeira Página"
              >
                <ChevronsLeft size={16} />
              </button>
              <button
                id="cad-page-prev"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-outline-variant text-outline hover:bg-slate-50 hover:text-on-surface transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Página Anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                id="cad-page-next"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded border border-outline-variant text-outline hover:bg-slate-50 hover:text-on-surface transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Próxima Página"
              >
                <ChevronRight size={16} />
              </button>
              <button
                id="cad-page-last"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded border border-outline-variant text-outline hover:bg-slate-50 hover:text-on-surface transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Última Página"
              >
                <ChevronsRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Listagem: Motoristas (só na aba Motoristas) */}
      {activeSubTab === 'motoristas' && (
      <div className="bg-white border border-outline-variant rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant pb-4">
          <div>
            <h3 className="text-lg font-bold text-on-surface font-sans flex items-center gap-2">
              <User size={18} className="text-industrial-blue-deep" />
              <span>Motoristas Cadastrados</span>
            </h3>
            <p className="text-xs text-outline mt-1">
              Gerencie os motoristas que realizam as coletas e entregas de pneus inservíveis.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-outline-variant text-[11px] font-mono font-bold text-outline uppercase tracking-wider">
                <th className="py-3 px-4">Nome</th>
                <th className="py-3 px-4">CNH</th>
                <th className="py-3 px-4">Telefone</th>
                <th className="py-3 px-4">E-mail</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm text-on-surface">
              {motoristas.length > 0 ? (
                motoristas.map((m) => (
                  <tr key={m.id} className={`hover:bg-slate-50 transition ${!m.ativo ? 'opacity-60' : ''}`}>
                    <td className="py-4 px-4 font-medium text-on-surface">{m.nome}</td>
                    <td className="py-4 px-4 font-mono text-xs">{m.cnh}</td>
                    <td className="py-4 px-4">{m.telefone}</td>
                    <td className="py-4 px-4 text-sm">{m.email}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-block text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded ${
                        m.ativo ? 'bg-green-100 text-success-green' : 'bg-red-100 text-error-red'
                      }`}>
                        {m.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleOpenEditMotorista(m)}
                          className="text-industrial-blue-deep hover:text-industrial-blue-deep/80 p-1 rounded transition cursor-pointer"
                          title="Editar Motorista"
                        >
                          <UserCheck size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`Deseja realmente excluir o motorista ${m.nome}?`)) {
                              onDeleteMotorista(m.id);
                            }
                          }}
                          className="text-outline hover:text-error-red p-1 rounded transition cursor-pointer"
                          title="Excluir Motorista"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-on-surface-variant italic font-sans">
                    Nenhum motorista cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Modal: Editar Gerador */}
      {editingGerador && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg p-6 shadow-2xl w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <UserCheck size={20} className="text-industrial-blue-deep" />
                <span>Editar Gerador / Prefeitura</span>
              </h3>
              <button 
                onClick={() => setEditingGerador(null)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditGeradorSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Razão Social</label>
                  <input 
                    type="text" 
                    value={razaoSocial || editingGerador.razao_social}
                    onChange={(e) => setRazaoSocial(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">CNPJ</label>
                  <input 
                    type="text" 
                    value={cnpj || editingGerador.cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Município</label>
                  <input 
                    type="text" 
                    value={municipio || editingGerador.municipio}
                    onChange={(e) => setMunicipio(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Valor por Tonelada (R$)</label>
                  <input 
                    type="number" 
                    value={editValorPorTon}
                    onChange={(e) => setEditValorPorTon(Number(e.target.value))}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Responsável</label>
                  <input 
                    type="text" 
                    value={editNomeEng}
                    onChange={(e) => setEditNomeEng(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">E-mail</label>
                  <input 
                    type="email" 
                    value={editEmailEng}
                    onChange={(e) => setEditEmailEng(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-outline uppercase font-sans">Telefone</label>
                  <input 
                    type="text" 
                    value={editTelEng}
                    onChange={(e) => setEditTelEng(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setEditingGerador(null)}
                  className="px-4 py-2 text-sm text-outline hover:bg-slate-100 rounded cursor-pointer border border-outline-variant"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 text-sm font-bold bg-automation-azure hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Motorista */}
      {editingMotoristaId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg p-6 shadow-2xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <User size={20} className="text-industrial-blue-deep" />
                <span>Editar Motorista</span>
              </h3>
              <button 
                onClick={() => setEditingMotoristaId(null)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditMotoristaSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Nome Completo</label>
                <input 
                  type="text" 
                  value={editMotoristaNome}
                  onChange={(e) => setEditMotoristaNome(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">CNH</label>
                <input 
                  type="text" 
                  value={editMotoristaCnh}
                  onChange={(e) => setEditMotoristaCnh(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Telefone</label>
                <input 
                  type="text" 
                  value={editMotoristaTelefone}
                  onChange={(e) => setEditMotoristaTelefone(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">E-mail (opcional)</label>
                <input 
                  type="email" 
                  value={editMotoristaEmail}
                  onChange={(e) => setEditMotoristaEmail(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-outline uppercase font-sans">Status</label>
                <select 
                  value={editMotoristaAtivo ? 'true' : 'false'}
                  onChange={(e) => setEditMotoristaAtivo(e.target.value === 'true')}
                  className="w-full bg-white border border-outline-variant rounded p-2 text-sm focus:outline-none focus:border-automation-azure"
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setEditingMotoristaId(null)}
                  className="px-4 py-2 text-sm text-outline hover:bg-slate-100 rounded cursor-pointer border border-outline-variant"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 text-sm font-bold bg-automation-azure hover:bg-opacity-95 text-white rounded transition shadow cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
