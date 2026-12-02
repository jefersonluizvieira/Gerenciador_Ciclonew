/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  Building, 
  FileText, 
  LifeBuoy, 
  LogOut, 
  Search, 
  Bell, 
  Settings,
  Cpu,
  User,
  ExternalLink,
  Shield,
  Lock,
  ArrowLeftRight,
  Database,
  AlertCircle
} from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { Lancamentos } from './components/Lancamentos';
import { Cadastros } from './components/Cadastros';
import { Documentos } from './components/Documentos';
import { Login } from './components/Login';
import { Configuracoes } from './components/Configuracoes';
import { Transferencias } from './components/Transferencias';
import { LancamentoConsolidado, DadosEntidadeGeradora, UsuarioAutenticado, PermissoesPerfil, Transferencia, Motorista, DocumentoDdr, DocumentoOs, PayloadEmissaoDocumento } from './types';
import { 
  INITIAL_LANCAMENTOS, 
  GERADORES_PADRAO, 
  RECEPTOR_PADRAO,
  PARAMETROS_FINANCEIROS_PADRAO,
  USUARIOS_PADRAO,
  PERMISSOES_PADRAO,
  INITIAL_TRANSFERENCIAS,
  MOTORISTAS_PADRAO
} from './initialData';
import {
  supabase,
  isSupabaseConfigured,
  testSupabaseConnection,
  fetchUsuarios,
  saveUsuario,
  deleteUsuarioFromDb,
  fetchPermissoesPerfil,
  savePermissoesPerfil,
  fetchGeradores,
  saveGerador,
  deleteGeradorFromDb,
  fetchTransferencias,
  saveTransferencia,
  deleteTransferenciaFromDb,
  fetchLancamentos,
  saveLancamento,
  deleteLancamentoFromDb,
  fetchMotoristas,
  saveMotorista,
  deleteMotoristaFromDb,
  fetchDocumentosDdr,
  fetchDocumentosOs,
  saveDocumentoDdr,
  saveDocumentoOs
} from './lib/supabase';

export default function App() {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioAutenticado[]>(USUARIOS_PADRAO);
  const [permissoes, setPermissoes] = useState<Record<string, PermissoesPerfil>>(PERMISSOES_PADRAO);
  const [receptor, setReceptor] = useState(RECEPTOR_PADRAO);
  const [valoresPrefeitura, setValoresPrefeitura] = useState<Record<string, any>>(PARAMETROS_FINANCEIROS_PADRAO);

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [lancamentos, setLancamentos] = useState<LancamentoConsolidado[]>(INITIAL_LANCAMENTOS);
  const [transferencias, setTransferencias] = useState<Transferencia[]>(INITIAL_TRANSFERENCIAS);
  const [geradores, setGeradores] = useState<DadosEntidadeGeradora[]>(GERADORES_PADRAO);
  const [motoristas, setMotoristas] = useState<Motorista[]>(MOTORISTAS_PADRAO);
  const [documentosDdr, setDocumentosDdr] = useState<DocumentoDdr[]>([]);
  const [documentosOs, setDocumentosOs] = useState<DocumentoOs[]>([]);

  const [selectedLancamentoId, setSelectedLancamentoId] = useState<string | undefined>(undefined);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  const [supabaseStatus, setSupabaseStatus] = useState<'connected' | 'disconnected' | 'loading'>('loading');
  const [supabaseError, setSupabaseError] = useState<string | null>(null);

  const clearSupabaseError = () => setSupabaseError(null);

  const reportSupabaseError = (context: string, err: any) => {
    const msg = err?.message || String(err);
    const full = `[${context}] ${msg}`;
    console.error(full);
    setSupabaseError(full);
  };

  useEffect(() => {
    let cancelled = false;

    async function initDb() {
      if (!usuario) return;

      try {
        if (isSupabaseConfigured()) {
          setSupabaseStatus('loading');
          const connection = await testSupabaseConnection();
          if (!connection.ok) {
            throw new Error(connection.error);
          }

          const [loadedUsers, loadedGeradores, loadedTransf, loadedLanc, loadedMotoristas, loadedDdr, loadedOs, loadedPermissoes] = await Promise.all([
            fetchUsuarios(),
            fetchGeradores(),
            fetchTransferencias(),
            fetchLancamentos(),
            fetchMotoristas(),
            fetchDocumentosDdr(),
            fetchDocumentosOs(),
            fetchPermissoesPerfil()
          ]);

          if (cancelled) return;

          if (loadedGeradores.length === 0 && loadedLanc.length === 0) {
            console.log('Banco de dados Supabase vazio. Realizando semeadura inicial (seeding)...');
            await Promise.all([
              ...usuarios.map(u => saveUsuario(u)),
              ...geradores.map(g => {
                const fin = PARAMETROS_FINANCEIROS_PADRAO[g.razao_social] || {
                  valor_por_tonelada: 200,
                  proximo_numero_ddr: '12402',
                  nome_engenheiro_prefeitura: '',
                  email_engenheiro: '',
                  telefone_engenheiro: ''
                };
                return saveGerador(
                  g,
                  fin.valor_por_tonelada,
                  fin.proximo_numero_ddr,
                  fin.nome_engenheiro_prefeitura,
                  fin.email_engenheiro,
                  fin.telefone_engenheiro
                );
              }),
              ...transferencias.map(t => saveTransferencia(t)),
              ...lancamentos.map(l => saveLancamento(l))
            ]);
            setSupabaseStatus('connected');
          } else {
            if (loadedUsers.length > 0) setUsuarios(loadedUsers);
            if (loadedGeradores.length > 0) setGeradores(loadedGeradores);
            if (loadedTransf.length > 0) setTransferencias(loadedTransf);
            if (loadedLanc.length > 0) setLancamentos(loadedLanc);
            if (loadedMotoristas.length > 0) setMotoristas(loadedMotoristas);
            if (loadedDdr.length > 0) setDocumentosDdr(loadedDdr);
            if (loadedOs.length > 0) setDocumentosOs(loadedOs);
            if (Object.keys(loadedPermissoes).length > 0) {
              setPermissoes({ ...PERMISSOES_PADRAO, ...loadedPermissoes });
            }
            setSupabaseStatus('connected');
          }
        } else {
          if (cancelled) return;
          setSupabaseStatus('disconnected');
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Falha ao inicializar banco de dados:', err);
        setSupabaseStatus('disconnected');
        setSupabaseError(err?.message || String(err));
      }
    }

    initDb();

    return () => {
      cancelled = true;
    };
  }, [usuario]);

  const handleAddTransferencia = async (nova: Transferencia) => {
    setTransferencias([nova, ...transferencias]);
    if (isSupabaseConfigured()) {
      try {
        await saveTransferencia(nova);
      } catch (err) {
        setTransferencias(transferencias.filter(t => t.id !== nova.id));
        reportSupabaseError('Transferência', err);
      }
    }
  };

  const handleDeleteTransferencia = async (id: string) => {
    const prev = transferencias;
    setTransferencias(transferencias.filter(t => t.id !== id));
    if (isSupabaseConfigured()) {
      try {
        await deleteTransferenciaFromDb(id);
      } catch (err) {
        setTransferencias(prev);
        reportSupabaseError('Transferência', err);
      }
    }
  };

  const handleAddUsuario = async (novo: UsuarioAutenticado) => {
    const prev = usuarios;
    setUsuarios([...usuarios, novo]);
    if (isSupabaseConfigured()) {
      try {
        await saveUsuario(novo);
      } catch (err) {
        setUsuarios(prev);
        reportSupabaseError('Usuário', err);
      }
    }
  };

  const handleUpdateUsuario = async (atualizado: UsuarioAutenticado) => {
    const prev = usuarios;
    setUsuarios(usuarios.map(u => u.id === atualizado.id ? atualizado : u));
    if (usuario && usuario.id === atualizado.id) {
      setUsuario(atualizado);
    }
    if (isSupabaseConfigured()) {
      try {
        await saveUsuario(atualizado);
      } catch (err) {
        setUsuarios(prev);
        if (usuario && usuario.id === atualizado.id) {
          setUsuario(prev.find(u => u.id === atualizado.id) || usuario);
        }
        reportSupabaseError('Usuário', err);
      }
    }
  };

  const handleToggleUsuarioAtivo = async (id: string) => {
    const prev = usuarios;
    const updated = usuarios.map(u => u.id === id ? { ...u, ativo: !u.ativo } : u);
    setUsuarios(updated);

    if (usuario && usuario.id === id) {
      setUsuario(null);
    }

    if (isSupabaseConfigured()) {
      const target = updated.find(u => u.id === id);
      if (target) {
        try {
          await saveUsuario(target);
        } catch (err) {
          setUsuarios(prev);
          reportSupabaseError('Usuário', err);
        }
      }
    }
  };

  const handleDeleteUsuario = async (id: string) => {
    const prev = usuarios;
    setUsuarios(usuarios.filter(u => u.id !== id));
    if (usuario && usuario.id === id) {
      setUsuario(null);
    }

    if (isSupabaseConfigured()) {
      try {
        await deleteUsuarioFromDb(id);
      } catch (err) {
        setUsuarios(prev);
        reportSupabaseError('Usuário', err);
      }
    }
  };

  const handleUpdatePermissao = async (perfil: string, chave: keyof PermissoesPerfil, valor: boolean) => {
    const prev = permissoes;
    const updated = {
      ...permissoes,
      [perfil]: {
        ...permissoes[perfil],
        [chave]: valor
      }
    };
    setPermissoes(updated);

    if (isSupabaseConfigured()) {
      try {
        await savePermissoesPerfil(updated);
      } catch (err) {
        setPermissoes(prev);
        reportSupabaseError('Permissões', err);
      }
    }
  };

  const handleUpdateValorPrefeitura = async (razaoSocial: string, novoValor: number) => {
    const prev = valoresPrefeitura;
    setValoresPrefeitura({
      ...valoresPrefeitura,
      [razaoSocial]: {
        ...valoresPrefeitura[razaoSocial],
        valor_por_tonelada: novoValor
      }
    });

    if (isSupabaseConfigured()) {
      try {
        const gerador = geradores.find(g => g.razao_social === razaoSocial);
        const fin = valoresPrefeitura[razaoSocial];
        if (gerador) {
          await saveGerador(
            gerador,
            fin.valor_por_tonelada,
            fin.proximo_numero_ddr,
            fin.nome_engenheiro_prefeitura,
            fin.email_engenheiro,
            fin.telefone_engenheiro
          );
        }
      } catch (err) {
        setValoresPrefeitura(prev);
        reportSupabaseError('Parâmetros Financeiros', err);
      }
    }
  };

  const handleUpdateReceptor = (novoReceptor: any) => {
    setReceptor(novoReceptor);
  };

  const permissaoUsuario = usuario ? permissoes[usuario.perfil] : {
    criarLancamento: false,
    editarLancamento: false,
    excluirLancamento: false,
    gerenciarPrefeituras: false,
    gerarDocumentos: false,
    alterarParametros: false,
    configurarAcessos: false
  };

  // Regras de acesso por módulo (aplicadas além da matriz de permissões):
  // Balança = Operador (e Administrador); Faturamento = Gerente/Administrador; Configurações = Administrador.
  const podeAcessarBalanca = usuario?.perfil === 'OPERADOR_BALANCA' || usuario?.perfil === 'ADMINISTRADOR';
  const podeAcessarFaturamento =
    (usuario?.perfil === 'GERENTE_LOGISTICA' || usuario?.perfil === 'ADMINISTRADOR') && permissaoUsuario.gerarDocumentos;
  const podeAcessarConfiguracoes = usuario?.perfil === 'ADMINISTRADOR';
  const podeGerenciarCadastros = permissaoUsuario.gerenciarPrefeituras && usuario?.perfil !== 'OPERADOR_BALANCA';

  const handleAddLancamento = async (novo: LancamentoConsolidado) => {
    const prev = lancamentos;
    setLancamentos([novo, ...lancamentos]);
    setSelectedLancamentoId(novo.id);

    if (isSupabaseConfigured()) {
      try {
        await saveLancamento(novo);
      } catch (err) {
        setLancamentos(prev);
        setSelectedLancamentoId(undefined);
        reportSupabaseError('Lançamento', err);
      }
    }
  };

  const handleUpdateStatus = async (id: string, status: LancamentoConsolidado['status']) => {
    const prev = lancamentos;
    const updated = lancamentos.map(l => l.id === id ? { ...l, status } : l);
    setLancamentos(updated);

    if (isSupabaseConfigured()) {
      const target = updated.find(l => l.id === id);
      if (target) {
        try {
          await saveLancamento(target);
        } catch (err) {
          setLancamentos(prev);
          reportSupabaseError('Lançamento', err);
        }
      }
    }
  };

  const handleDeleteLancamento = async (id: string) => {
    const prev = lancamentos;
    setLancamentos(lancamentos.filter(l => l.id !== id));

    if (isSupabaseConfigured()) {
      try {
        await deleteLancamentoFromDb(id);
      } catch (err) {
        setLancamentos(prev);
        reportSupabaseError('Lançamento', err);
      }
    }
  };

  const handleAddGerador = async (
    novo: DadosEntidadeGeradora,
    engenheiroName: string,
    email: string,
    telefone: string,
    valorTon: number
  ) => {
    const prev = geradores;
    setGeradores([...geradores, novo]);
    const nextDdr = String(12400 + lancamentos.length + 10);
    PARAMETROS_FINANCEIROS_PADRAO[novo.razao_social] = {
      valor_por_tonelada: valorTon,
      proximo_numero_ddr: nextDdr,
      nome_engenheiro_prefeitura: engenheiroName,
      email_engenheiro: email,
      telefone_engenheiro: telefone
    };

    if (isSupabaseConfigured()) {
      try {
        await saveGerador(novo, valorTon, nextDdr, engenheiroName, email, telefone);
      } catch (err) {
        setGeradores(prev);
        delete PARAMETROS_FINANCEIROS_PADRAO[novo.razao_social];
        reportSupabaseError('Gerador/Prefeitura', err);
      }
    }
  };

  const handleDeleteGerador = async (cnpj: string) => {
    const prev = geradores;
    setGeradores(geradores.filter(g => g.cnpj !== cnpj));

    if (isSupabaseConfigured()) {
      try {
        await deleteGeradorFromDb(cnpj);
      } catch (err) {
        setGeradores(prev);
        reportSupabaseError('Gerador/Prefeitura', err);
      }
    }
  };

  const handleEditGerador = async (
    cnpj: string,
    atualizado: DadosEntidadeGeradora,
    engenheiroName: string,
    email: string,
    telefone: string,
    valorTon: number
  ) => {
    const prev = geradores;
    setGeradores(geradores.map(g => g.cnpj === cnpj ? atualizado : g));

    const nextDdr = String(12400 + lancamentos.length + 10);
    PARAMETROS_FINANCEIROS_PADRAO[atualizado.razao_social] = {
      valor_por_tonelada: valorTon,
      proximo_numero_ddr: nextDdr,
      nome_engenheiro_prefeitura: engenheiroName,
      email_engenheiro: email,
      telefone_engenheiro: telefone
    };

    if (isSupabaseConfigured()) {
      try {
        await saveGerador(atualizado, valorTon, nextDdr, engenheiroName, email, telefone);
      } catch (err) {
        setGeradores(prev);
        reportSupabaseError('Editar Gerador', err);
      }
    }
  };

  const handleAddMotorista = async (novo: Motorista) => {
    const prev = motoristas;
    setMotoristas([novo, ...motoristas]);

    if (isSupabaseConfigured()) {
      try {
        await saveMotorista(novo);
      } catch (err) {
        setMotoristas(prev);
        reportSupabaseError('Motorista', err);
      }
    }
  };

  const handleEditMotorista = async (id: string, atualizado: Motorista) => {
    const prev = motoristas;
    setMotoristas(motoristas.map(m => m.id === id ? atualizado : m));

    if (isSupabaseConfigured()) {
      try {
        await saveMotorista(atualizado);
      } catch (err) {
        setMotoristas(prev);
        reportSupabaseError('Editar Motorista', err);
      }
    }
  };

  const handleDeleteMotorista = async (id: string) => {
    const prev = motoristas;
    setMotoristas(motoristas.filter(m => m.id !== id));

    if (isSupabaseConfigured()) {
      try {
        await deleteMotoristaFromDb(id);
      } catch (err) {
        setMotoristas(prev);
        reportSupabaseError('Excluir Motorista', err);
      }
    }
  };

  // --- Emissão de Documentos (DDR / OS) ---

  const handleEmitirDdr = async (payload: PayloadEmissaoDocumento): Promise<DocumentoDdr | null> => {
    const hojeBrasilia = new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).split(' ')[0];
    const ano = Number(hojeBrasilia.split('-')[0]);

    if (isSupabaseConfigured()) {
      try {
        const salvo = await saveDocumentoDdr(payload, ano);
        setDocumentosDdr(prev => [salvo, ...prev]);
        return salvo;
      } catch (err) {
        reportSupabaseError('Documento DDR', err);
        return null;
      }
    }

    // Modo local (sem Supabase): numeração baseada no estado atual
    const nextId = (documentosDdr[0]?.id || 0) + 1;
    const salvo: DocumentoDdr = { id: nextId, data_emissao: payload.data_emissao, ano, ...payload };
    setDocumentosDdr(prev => [salvo, ...prev]);
    return salvo;
  };

  const handleEmitirOs = async (payload: PayloadEmissaoDocumento, valorTotal: number): Promise<DocumentoOs | null> => {
    if (isSupabaseConfigured()) {
      try {
        const salvo = await saveDocumentoOs(payload, valorTotal);
        setDocumentosOs(prev => [salvo, ...prev]);
        return salvo;
      } catch (err) {
        reportSupabaseError('Documento OS', err);
        return null;
      }
    }

    // Modo local (sem Supabase): numeração baseada no estado atual
    const nextId = (documentosOs[0]?.id || 0) + 1;
    const salvo: DocumentoOs = { id: nextId, data_emissao: payload.data_emissao, ...payload, valor_total: valorTotal };
    setDocumentosOs(prev => [salvo, ...prev]);
    return salvo;
  };

  if (!usuario) {
    return <Login onLoginSuccess={(u) => setUsuario(u)} />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">

      <div className="flex-1 flex flex-col md:flex-row">

        <aside id="sidebar" className="no-print w-full md:w-64 bg-[#edf2f9] border-r border-outline-variant flex flex-col justify-between py-6 px-4 md:sticky md:top-0 md:h-screen">

          <div className="space-y-8">
            <div className="flex items-center gap-3 px-2">
              <div className="w-11 h-11 bg-white rounded flex items-center justify-center shadow-sm border border-outline-variant p-1.5">
                <img
                  src="/logo-ciclonew.png"
                  alt="Ciclonew Reciclagem"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-bold text-on-surface text-base tracking-tight font-sans">
                  Ciclonew Reciclagem
                </h2>
                <p className="text-[10px] font-semibold text-outline tracking-wider font-mono uppercase">
                  RECICLAGEM & LOGÍSTICA
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              <button
                id="tab-dashboard"
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </button>

              {podeAcessarBalanca && (
                <button
                  id="tab-lancamentos"
                  onClick={() => setActiveTab('lancamentos')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'lancamentos' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
                >
                  <Activity size={18} />
                  <span>Balança / Lançamentos</span>
                </button>
              )}

              <button
                id="tab-transferencias"
                onClick={() => setActiveTab('transferencias')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'transferencias' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
              >
                <ArrowLeftRight size={18} />
                <span>Controle de Saídas</span>
              </button>

              {permissaoUsuario.gerenciarPrefeituras && (
                <button
                  id="tab-cadastros"
                  onClick={() => setActiveTab('cadastros')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'cadastros' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
                >
                  <Building size={18} />
                  <span>Cadastros</span>
                </button>
              )}

              {podeAcessarFaturamento && (
                <button
                  id="tab-documentos"
                  onClick={() => setActiveTab('documentos')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'documentos' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
                >
                  <FileText size={18} />
                  <span>Faturamento (DDR/OS)</span>
                </button>
              )}

              {podeAcessarConfiguracoes && (
                <button
                  id="tab-configuracoes"
                  onClick={() => setActiveTab('configuracoes')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-all cursor-pointer ${activeTab === 'configuracoes' ? 'bg-industrial-blue-deep text-white shadow-sm' : 'text-outline hover:bg-slate-100 hover:text-on-surface'}`}
                >
                  <Settings size={18} />
                  <span>Configurações</span>
                </button>
              )}
            </nav>
          </div>

          <div className="space-y-3 pt-6 border-t border-outline-variant">
            <button
              onClick={() => setUsuario(null)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
            >
              <LogOut size={16} />
              <span>Sair do Sistema</span>
            </button>
            <button
              onClick={() => alert("Suporte Técnico Ecoponto Guaxupé: (35) 99156-9206 ou pelo email ecopontoguaxupe@gallopneus.com.br")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold text-outline hover:bg-slate-100 hover:text-on-surface transition cursor-pointer"
            >
              <LifeBuoy size={16} />
              <span>Suporte Técnico</span>
            </button>
            <div className="flex items-center justify-between px-3 text-[10px] text-outline font-mono">
              <span>SISTEMA ATIVO</span>
              <span className="w-2 h-2 rounded-full bg-success-green inline-block animate-ping"></span>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col min-w-0">

          <header className="no-print bg-white border-b border-outline-variant h-16 flex items-center justify-between px-6 md:sticky md:top-0 z-10">
            {podeAcessarBalanca ? (
              <div className="relative w-72">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  placeholder="Buscar ordens, placas..."
                  value={globalSearch}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    if (activeTab === 'dashboard') {
                      setActiveTab('lancamentos');
                    }
                  }}
                  className="w-full bg-slate-50 border border-outline-variant rounded pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:bg-white"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold text-outline">
                <Shield size={15} className="text-industrial-blue-deep" />
                <span>Painel Gerencial Ciclonew</span>
              </div>
            )}

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-outline-variant bg-slate-50 text-[11px] font-mono font-medium">
                {supabaseStatus === 'connected' ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-success-green inline-block animate-pulse"></span>
                    <span className="text-success-green font-bold">Supabase Conectado</span>
                  </>
                ) : supabaseStatus === 'loading' ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block animate-spin"></span>
                    <span className="text-amber-500 font-bold">Conectando...</span>
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block"></span>
                    <span className="text-slate-500">Banco Local Simulado</span>
                  </>
                )}
              </div>

              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-bold text-on-surface font-sans">{usuario.nome}</span>
                <span className="text-[10px] font-semibold text-outline font-mono uppercase">
                  {usuario.perfil === 'ADMINISTRADOR' ? 'DIRETORIA / ADMIN' : usuario.turno ? `${usuario.turno} - ${usuario.unidade}` : usuario.perfil.replace('_', ' ')}
                </span>
              </div>
              <div className="w-9 h-9 bg-industrial-blue-deep text-white rounded-full flex items-center justify-center font-bold text-sm font-mono border border-outline-variant uppercase">
                {usuario.nome.substring(0, 2)}
              </div>
            </div>
          </header>

          <div className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">

            {supabaseStatus === 'disconnected' && (
              <div className="bg-slate-50 border border-outline-variant rounded-lg p-4 text-xs text-on-surface-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
                <div>
                  <h4 className="font-bold text-on-surface font-sans flex items-center gap-2">
                    <Database size={15} className="text-slate-500" />
                    <span>Integração com Banco de Dados Supabase Pronta</span>
                  </h4>
                  <p className="mt-1 text-slate-500 leading-relaxed">
                    A aplicação está operando com persistência em cache local (Mocks). Para habilitar a sincronização em tempo real no seu banco Supabase, configure as variáveis de ambiente <code className="bg-slate-200 text-red-600 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_URL</code> e <code className="bg-slate-200 text-red-600 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_ANON_KEY</code> no painel de Secrets ou no arquivo <code className="bg-slate-100 text-slate-800 border px-1 py-0.5 rounded font-mono">.env</code>.
                  </p>
                </div>
                <div className="flex shrink-0">
                  <a
                    href="https://supabase.com"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-white hover:bg-slate-50 border border-outline-variant text-on-surface font-bold px-3 py-2 rounded transition-all cursor-pointer flex items-center gap-1.5 shadow-sm text-xs"
                  >
                    <span>Supabase Dashboard</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            )}

            {supabaseError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-red-900 font-sans flex items-center gap-2">
                      <span>Falha ao gravar no Supabase</span>
                    </h4>
                    <p className="mt-1 text-red-700 leading-relaxed break-words">
                      {supabaseError}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0">
                  <button
                    onClick={clearSupabaseError}
                    className="text-red-600 hover:text-red-800 font-bold text-xs underline hover:decoration-red-500 cursor-pointer"
                  >
                    Dispensar
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'dashboard' && (
              <Dashboard
                lancamentos={lancamentos}
                podeLancar={podeAcessarBalanca}
                onSelectLancamento={(id) => {
                  setSelectedLancamentoId(id);
                  setActiveTab('lancamentos');
                }}
                onNavigateToTab={(tab) => {
                  if (tab === 'lancamentos' && !podeAcessarBalanca) return;
                  if (tab === 'documentos' && !podeAcessarFaturamento) return;
                  if (tab === 'configuracoes' && !podeAcessarConfiguracoes) return;
                  if (tab === 'cadastros' && !podeGerenciarCadastros) return;
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'lancamentos' && podeAcessarBalanca && (
              <Lancamentos 
                lancamentos={lancamentos}
                geradores={geradores}
                motoristas={motoristas}
                onAddLancamento={handleAddLancamento}
                onUpdateStatus={handleUpdateStatus}
                onDeleteLancamento={handleDeleteLancamento}
                selectedId={selectedLancamentoId}
                onSelectLancamento={setSelectedLancamentoId}
                usuarioLogado={usuario}
                permissoes={permissaoUsuario}
              />
            )}

            {activeTab === 'cadastros' && podeGerenciarCadastros && (
              <Cadastros 
                geradores={geradores}
                motoristas={motoristas}
                onAddGerador={handleAddGerador}
                onEditGerador={handleEditGerador}
                onDeleteGerador={handleDeleteGerador}
                onAddMotorista={handleAddMotorista}
                onEditMotorista={handleEditMotorista}
                onDeleteMotorista={handleDeleteMotorista}
                usuarioLogado={usuario}
                permissoes={permissaoUsuario}
              />
            )}

            {activeTab === 'transferencias' && (
              <Transferencias 
                transferencias={transferencias}
                motoristas={motoristas}
                onAddTransferencia={handleAddTransferencia}
                onDeleteTransferencia={handleDeleteTransferencia}
                usuarioLogado={usuario}
                permissoes={permissaoUsuario}
              />
            )}

            {activeTab === 'documentos' && podeAcessarFaturamento && (
              <Documentos 
                lancamentos={lancamentos}
                geradores={geradores}
                receptor={receptor}
                documentosDdr={documentosDdr}
                documentosOs={documentosOs}
                onEmitirDdr={handleEmitirDdr}
                onEmitirOs={handleEmitirOs}
              />
            )}

            {activeTab === 'configuracoes' && podeAcessarConfiguracoes && (
              <Configuracoes 
                usuarios={usuarios}
                onAddUsuario={handleAddUsuario}
                onUpdateUsuario={handleUpdateUsuario}
                onToggleUsuarioAtivo={handleToggleUsuarioAtivo}
                onDeleteUsuario={handleDeleteUsuario}
                permissoesAtuais={permissoes}
                onUpdatePermissao={handleUpdatePermissao}
                valoresPrefeitura={valoresPrefeitura}
                onUpdateValorPrefeitura={handleUpdateValorPrefeitura}
                receptor={receptor}
                onUpdateReceptor={handleUpdateReceptor}
                usuarioLogado={usuario}
              />
            )}

          </div>

          <footer className="no-print border-t border-outline-variant py-4 px-6 bg-white text-center text-xs text-outline font-sans">
            Ciclonew Reciclagem Ltda. © 2026. Todos os direitos reservados.
          </footer>
        </main>
      </div>
    </div>
  );
}
