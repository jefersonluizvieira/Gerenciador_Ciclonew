/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Users, 
  ShieldCheck, 
  Sliders, 
  Plus, 
  Trash2, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  Lock, 
  Unlock,
  KeyRound,
  Building,
  DollarSign,
  AlertTriangle,
  Info,
  ShieldAlert
} from 'lucide-react';
import { UsuarioAutenticado, PermissoesPerfil, PerfilUsuario } from '../types';

interface ConfiguracoesProps {
  usuarios: UsuarioAutenticado[];
  onAddUsuario: (novo: UsuarioAutenticado) => void;
  onUpdateUsuario: (atualizado: UsuarioAutenticado) => void;
  onToggleUsuarioAtivo: (id: string) => void;
  onDeleteUsuario: (id: string) => void;
  permissoesAtuais: Record<string, PermissoesPerfil>;
  onUpdatePermissao: (perfil: string, chave: keyof PermissoesPerfil, valor: boolean) => void;
  valoresPrefeitura: Record<string, any>;
  onUpdateValorPrefeitura: (razaoSocial: string, novoValor: number) => void;
  receptor: any;
  onUpdateReceptor: (novoReceptor: any) => void;
  usuarioLogado: UsuarioAutenticado;
}

export const Configuracoes: React.FC<ConfiguracoesProps> = ({
  usuarios,
  onAddUsuario,
  onUpdateUsuario,
  onToggleUsuarioAtivo,
  onDeleteUsuario,
  permissoesAtuais,
  onUpdatePermissao,
  valoresPrefeitura,
  onUpdateValorPrefeitura,
  receptor,
  onUpdateReceptor,
  usuarioLogado
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'usuarios' | 'permissoes' | 'parametros'>('usuarios');

  // Form states for new user
  const [nome, setNome] = useState('');
  const [usuarioLogin, setUsuarioLogin] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<'ADMINISTRADOR' | 'OPERADOR_BALANCA' | 'GERENTE_LOGISTICA'>('OPERADOR_BALANCA');
  const [turno, setTurno] = useState('Geral');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for receptor parameters
  const [receptorRazao, setReceptorRazao] = useState(receptor.razao_social);
  const [receptorCnpj, setReceptorCnpj] = useState(receptor.cnpj);
  const [receptorCetesb, setReceptorCetesb] = useState(receptor.cadastro_cetesb);
  const [receptorIbama, setReceptorIbama] = useState(receptor.ctf_ibama);
  const [receptorLicenca, setReceptorLicenca] = useState(receptor.licenca_operacao);
  const [paramEditSucesso, setParamEditSucesso] = useState(false);

  const ehUltimoAdminAtivo = (alvo: UsuarioAutenticado) =>
    alvo.perfil === 'ADMINISTRADOR' &&
    alvo.ativo &&
    !usuarios.some((u) => u.id !== alvo.id && u.perfil === 'ADMINISTRADOR' && u.ativo);

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loginNormalizado = usuarioLogin.trim().toLowerCase();
    const emailNormalizado = email.trim().toLowerCase();

    if (!nome || !loginNormalizado || !emailNormalizado || !senha) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (usuarios.some((u) => (u.usuario || '').toLowerCase() === loginNormalizado)) {
      alert("Este nome de usuário já está em uso. Escolha outro login.");
      return;
    }

    if (usuarios.some((u) => (u.email || '').toLowerCase() === emailNormalizado)) {
      alert("Este e-mail já está cadastrado para outro usuário.");
      return;
    }
    const novo: UsuarioAutenticado = {
      id: `USR-${Date.now()}`,
      nome: nome.trim(),
      usuario: loginNormalizado,
      email: emailNormalizado,
      senha,
      perfil,
      turno: perfil === 'OPERADOR_BALANCA' ? turno : undefined,
      unidade: 'Matriz',
      ativo: true
    };

    onAddUsuario(novo);
    setNome('');
    setUsuarioLogin('');
    setEmail('');
    setSenha('');
    setPerfil('OPERADOR_BALANCA');
    setShowAddForm(false);
  };

  const handleSaveReceptor = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateReceptor({
      ...receptor,
      razao_social: receptorRazao,
      cnpj: receptorCnpj,
      cadastro_cetesb: receptorCetesb,
      ctf_ibama: receptorIbama,
      licenca_operacao: receptorLicenca
    });
    setParamEditSucesso(true);
    setTimeout(() => setParamEditSucesso(false), 3000);
  };

  // Área restrita: apenas Administrador acessa parâmetros fiscais e contas de usuários
  if (usuarioLogado.perfil !== 'ADMINISTRADOR') {
    return (
      <div className="bg-white border border-outline-variant rounded-lg p-12 text-center max-w-2xl mx-auto space-y-4">
        <ShieldAlert className="text-error-red mx-auto" size={48} />
        <h2 className="text-xl font-bold text-on-surface">Acesso Negado</h2>
        <p className="text-sm text-outline">
          Suas credenciais de <strong>{usuarioLogado.perfil.replace('_', ' ')}</strong> não possuem autorização para acessar os Parâmetros Globais ou o Controle de Acesso do Sistema.</p>
        <p className="text-xs text-slate-400">Entre em contato com o administrador caso necessite de liberação de permissões.</p>
      </div>
    );
  }

  return (
    <div id="configuracoes-view" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-sans">
            Configurações do Sistema
          </h1>
          <p className="text-sm text-on-surface-variant">
            Área exclusiva do Administrador: gerencie contas de usuários, perfis de acesso, tarifas financeiras e regras fiscais receptoras.
          </p>
        </div>
      </div>

      {/* Navigation tabs inside Settings */}
      <div className="flex border-b border-outline-variant">
        <button
          onClick={() => setActiveSubTab('usuarios')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'usuarios'
              ? 'border-industrial-blue-deep text-industrial-blue-deep bg-slate-50'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          <Users size={16} />
          <span>Controle de Acesso</span>
        </button>
        <button
          onClick={() => setActiveSubTab('permissoes')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'permissoes'
              ? 'border-industrial-blue-deep text-industrial-blue-deep bg-slate-50'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          <ShieldCheck size={16} />
          <span>Permissões por Perfil</span>
        </button>
        <button
          onClick={() => setActiveSubTab('parametros')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'parametros'
              ? 'border-industrial-blue-deep text-industrial-blue-deep bg-slate-50'
              : 'border-transparent text-outline hover:text-on-surface'
          }`}
        >
          <Sliders size={16} />
          <span>Parâmetros Fiscais e Tarifas</span>
        </button>
      </div>

      {/* TAB 1: USER CONTROL */}
      {activeSubTab === 'usuarios' && (
        <div className="space-y-6">
          <div className="bg-white border border-outline-variant rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-on-surface font-sans">Usuários Registrados</h3>
                <p className="text-xs text-outline">Operadores de balança, gerentes de logística e administradores cadastrados no sistema.</p>
              </div>
              {usuarioLogado.perfil === 'ADMINISTRADOR' && (
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="flex items-center gap-2 bg-industrial-blue-deep text-white text-xs font-bold px-3 py-2 rounded transition hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus size={14} />
                  <span>Cadastrar Novo Usuário</span>
                </button>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-3.5 mb-5 flex gap-2 text-[11px] text-blue-800 leading-relaxed">
              <Info size={15} className="shrink-0 text-blue-500 mt-0.5" />
              <div>
                <strong>Regras de acesso por módulo:</strong> Balança / Lançamentos Diários é exclusivo de <strong>Operadores de Balança</strong>;
                Faturamento (DDR/OS) é exclusivo de <strong>Gerentes e Administradores</strong>;
                Configurações (tarifas fiscais e contas) é exclusivo do <strong>Administrador</strong>.
              </div>
            </div>

            {/* Add User Form */}
            {showAddForm && usuarioLogado.perfil === 'ADMINISTRADOR' && (
              <div className="bg-slate-50 border border-outline-variant rounded-lg p-5 mb-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <UserPlus size={16} className="text-industrial-blue-deep" />
                  <span>Novo Cadastro de Colaborador</span>
                </h4>
                <form onSubmit={handleAddUserSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-outline uppercase">Nome Completo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: João da Silva"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-outline uppercase">Usuário de Acesso</label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      placeholder="ex: joao.silva"
                      value={usuarioLogin}
                      onChange={(e) => setUsuarioLogin(e.target.value.replace(/\s/g, ''))}
                      className="w-full bg-white border border-outline-variant rounded p-2 text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-outline uppercase">E-mail Corporativo</label>
                    <input
                      type="email"
                      required
                      placeholder="joao@ciclonew.com.br"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-outline uppercase">Senha Provisória</label>
                    <input
                      type="password"
                      required
                      placeholder="mínimo 3 caracteres"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-outline uppercase">Perfil de Acesso</label>
                    <select
                      value={perfil}
                      onChange={(e) => setPerfil(e.target.value as any)}
                      className="w-full bg-white border border-outline-variant rounded p-2 text-xs font-semibold"
                    >
                      <option value="OPERADOR_BALANCA">Operador de Balança</option>
                      <option value="GERENTE_LOGISTICA">Gerente de Logística</option>
                      <option value="ADMINISTRADOR">Administrador Geral</option>
                    </select>
                  </div>
                  {perfil === 'OPERADOR_BALANCA' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-outline uppercase">Turno de Trabalho</label>
                      <select
                        value={turno}
                        onChange={(e) => setTurno(e.target.value)}
                        className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                      >
                        <option value="Turno A">Turno A - Matriz (06:00 - 14:00)</option>
                        <option value="Turno B">Turno B - Matriz (14:00 - 22:00)</option>
                        <option value="Geral">Turno Geral (08:00 - 17:00)</option>
                      </select>
                    </div>
                  )}
                  <div className="md:col-span-3 flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3.5 py-1.5 text-xs text-outline hover:underline"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="bg-automation-azure hover:bg-opacity-95 text-white font-bold text-xs px-5 py-2 rounded transition"
                    >
                      Adicionar Usuário
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List Table of users */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-outline-variant text-[10px] font-mono text-outline uppercase tracking-wider">
                    <th className="py-2.5 px-4">Nome</th>
                    <th className="py-2.5 px-4">Usuário</th>
                    <th className="py-2.5 px-4 hidden xl:table-cell">E-mail</th>
                    <th className="py-2.5 px-4">Perfil</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                    {usuarioLogado.perfil === 'ADMINISTRADOR' && <th className="py-2.5 px-4 text-right">Ações</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-xs text-on-surface">
                  {usuarios.map((usr) => (
                    <tr key={usr.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 shrink-0 rounded-full bg-industrial-blue-deep text-white flex items-center justify-center text-xs font-mono font-bold uppercase shadow-sm">
                            {usr.nome.substring(0, 2)}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 whitespace-nowrap">
                              {usr.nome}
                              {usr.id === usuarioLogado.id && (
                                <span className="text-[8px] bg-emerald-100 text-emerald-800 font-extrabold ml-1.5 px-1 py-0.5 rounded uppercase">VOCÊ</span>
                              )}
                            </div>
                            <div className="text-[9px] text-outline font-mono whitespace-nowrap">
                              {usr.turno ? `Turno: ${usr.turno}` : 'Escritório Adm'} / {usr.unidade || 'Matriz'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{usr.usuario || usr.email.split('@')[0]}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 hidden xl:table-cell">{usr.email}</td>
                      <td className="py-3 px-4">
                        {usuarioLogado.perfil === 'ADMINISTRADOR' && usr.id !== usuarioLogado.id ? (
                          <select
                            value={usr.perfil}
                            onChange={(e) => {
                              const novoPerfil = e.target.value as PerfilUsuario;
                              if (confirm(`Alterar o perfil de ${usr.nome} para ${novoPerfil.replace('_', ' ')}?`)) {
                                onUpdateUsuario({ ...usr, perfil: novoPerfil });
                              } else {
                                e.target.value = usr.perfil;
                              }
                            }}
                            className="bg-white border border-outline-variant rounded p-1 text-[10px] font-bold font-mono cursor-pointer"
                            title="Alterar perfil de acesso"
                          >
                            <option value="OPERADOR_BALANCA">OPERADOR BALANCA</option>
                            <option value="GERENTE_LOGISTICA">GERENTE LOGISTICA</option>
                            <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                          </select>
                        ) : (
                          <span className={`inline-block whitespace-nowrap text-[10px] font-bold font-mono px-2 py-0.5 rounded tracking-wide ${
                            usr.perfil === 'ADMINISTRADOR' ? 'bg-purple-100 text-purple-700' :
                            usr.perfil === 'GERENTE_LOGISTICA' ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {usr.perfil.replace('_', ' ')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          disabled={usuarioLogado.perfil !== 'ADMINISTRADOR' || usr.id === usuarioLogado.id || ehUltimoAdminAtivo(usr)}
                          onClick={() => onToggleUsuarioAtivo(usr.id)}
                          className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${
                            usr.ativo 
                              ? 'bg-green-100 text-success-green hover:bg-green-200' 
                              : 'bg-red-100 text-error-red hover:bg-red-200'
                          } disabled:opacity-75 disabled:hover:bg-green-100 cursor-pointer`}
                          title={
                            usr.id === usuarioLogado.id
                              ? "Não pode desativar seu próprio login"
                              : ehUltimoAdminAtivo(usr)
                                ? "Não é possível desativar o único administrador ativo"
                                : "Clique para alterar estado"
                          }
                        >
                          {usr.ativo ? (
                            <>
                              <Unlock size={10} />
                              <span>Ativo</span>
                            </>
                          ) : (
                            <>
                              <Lock size={10} />
                              <span>Bloqueado</span>
                            </>
                          )}
                        </button>
                      </td>
                      {usuarioLogado.perfil === 'ADMINISTRADOR' && (
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                const nova = prompt(`Definir nova senha para ${usr.nome}:`);
                                if (nova === null) return;
                                const limpa = nova.trim();
                                if (limpa.length < 3) {
                                  alert("A senha deve ter pelo menos 3 caracteres.");
                                  return;
                                }
                                onUpdateUsuario({ ...usr, senha: limpa });
                              }}
                              className="text-outline hover:text-industrial-blue-deep p-1 rounded transition cursor-pointer"
                              title="Redefinir senha"
                            >
                              <KeyRound size={14} />
                            </button>
                            <button
                              disabled={usr.id === usuarioLogado.id || ehUltimoAdminAtivo(usr)}
                              onClick={() => {
                                if (confirm(`Excluir conta de ${usr.nome}?`)) {
                                  onDeleteUsuario(usr.id);
                                }
                              }}
                              className="text-outline hover:text-error-red p-1 rounded transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              title={
                                usr.id === usuarioLogado.id
                                  ? "Não pode excluir sua própria conta"
                                  : ehUltimoAdminAtivo(usr)
                                    ? "Não é possível excluir o único administrador ativo"
                                    : "Excluir Usuário"
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERMISSIONS MATRIX */}
      {activeSubTab === 'permissoes' && (
        <div className="bg-white border border-outline-variant rounded-lg p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-on-surface font-sans">Permissões por Perfil</h3>
            <p className="text-xs text-outline mt-1">
              Configure as permissões operacionais de cada perfil. As regras de módulo (Balança, Faturamento e Configurações) são fixas por perfil e não podem ser desbloqueadas nesta matriz.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded text-xs text-blue-700 leading-relaxed flex gap-2">
            <Info size={16} className="shrink-0 text-blue-500 mt-0.5" />
            <div>
              <strong>Como funciona a Matriz de Permissões:</strong> Os papéis de usuários (Administrador, Balança, Logística) possuem atribuições predefinidas.
              {usuarioLogado.perfil === 'ADMINISTRADOR' ? (
                <span> Como <strong>Administrador</strong>, você pode habilitar ou desabilitar as permissões operacionais editáveis clicando nas caixas de seleção. As regras fixas de módulo permanecem bloqueadas.</span>
              ) : (
                <span> Suas permissões de <strong>{usuarioLogado.perfil.replace('_', ' ')}</strong> são de leitura para garantir conformidade operacional.</span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto border border-outline-variant rounded">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-outline-variant text-[10px] font-mono text-outline uppercase tracking-wider">
                  <th className="py-3 px-4">Funcionalidade / Ação</th>
                  <th className="py-3 px-4 text-center">Operador de Balança</th>
                  <th className="py-3 px-4 text-center">Gerente de Logística</th>
                  <th className="py-3 px-4 text-center">Administrador Geral</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-xs text-on-surface">
                
                {/* 1. Criar Lançamentos */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block">Lançar Balança / Registro de Carga</span>
                    <span className="text-[10px] text-outline">Lançamento de pesagem e preenchimento da carga de entrada</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                      checked={permissoesAtuais['OPERADOR_BALANCA']?.criarLancamento}
                      onChange={(e) => onUpdatePermissao('OPERADOR_BALANCA', 'criarLancamento', e.target.checked)}
                      className="w-4 h-4 text-industrial-blue-deep rounded"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Módulo Balança é exclusivo de Operadores e do Administrador"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* 2. Editar Lançamentos */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block">Editar Registros de Pesagem</span>
                    <span className="text-[10px] text-outline">Modificar dados de entrada ou saída lançados</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                      checked={permissoesAtuais['OPERADOR_BALANCA']?.editarLancamento}
                      onChange={(e) => onUpdatePermissao('OPERADOR_BALANCA', 'editarLancamento', e.target.checked)}
                      className="w-4 h-4 text-industrial-blue-deep rounded"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Módulo Balança é exclusivo de Operadores e do Administrador"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* 3. Excluir Lançamento */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block text-red-700">Deletar Histórico da Balança</span>
                    <span className="text-[10px] text-outline">Excluir registros de pesagem antigos (Crítico para auditoria)</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                      checked={permissoesAtuais['OPERADOR_BALANCA']?.excluirLancamento}
                      onChange={(e) => onUpdatePermissao('OPERADOR_BALANCA', 'excluirLancamento', e.target.checked)}
                      className="w-4 h-4 text-industrial-blue-deep rounded"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Módulo Balança é exclusivo de Operadores e do Administrador"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* 4. Gerenciar Prefeituras */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block">Cadastrar/Excluir Prefeituras Associadas</span>
                    <span className="text-[10px] text-outline">Modificar dados de entidades geradoras credenciadas</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Cadastros são exclusivos de Gerentes e Administradores"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                      checked={permissoesAtuais['GERENTE_LOGISTICA']?.gerenciarPrefeituras}
                      onChange={(e) => onUpdatePermissao('GERENTE_LOGISTICA', 'gerenciarPrefeituras', e.target.checked)}
                      className="w-4 h-4 text-industrial-blue-deep rounded"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* 5. Emitir Documentos */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block">Faturamento e Emissão de DDR/OS</span>
                    <span className="text-[10px] text-outline">Gerar e imprimir DDRs oficiais e Ordens de Serviço faturadas</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Faturamento é exclusivo de Gerentes e Administradores"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                      checked={permissoesAtuais['GERENTE_LOGISTICA']?.gerarDocumentos}
                      onChange={(e) => onUpdatePermissao('GERENTE_LOGISTICA', 'gerarDocumentos', e.target.checked)}
                      className="w-4 h-4 text-industrial-blue-deep rounded"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* 6. Alterar Parâmetros */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block text-red-700">Alterar Tarifas Financeiras de Contrato</span>
                    <span className="text-[10px] text-outline">Mudar valor cobrado por tonelada de pneus inservíveis</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Parâmetros fiscais são exclusivos do Administrador"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={false}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                      title="Parâmetros fiscais são exclusivos do Administrador"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      disabled={true}
                      checked={true}
                      className="w-4 h-4 text-slate-400 rounded cursor-not-allowed"
                    />
                  </td>
                </tr>

              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CONTRACT PARAMETERS */}
      {activeSubTab === 'parametros' && (
        <div className="space-y-6">
          <div className="bg-white border border-outline-variant rounded-lg p-6">
            <h3 className="text-lg font-bold text-on-surface font-sans mb-1">Dados Fiscais do Receptor Ecoponto</h3>
            <p className="text-xs text-outline mb-5">
              Estes parâmetros estruturam as declarações impressas de destinação (DDR) enviadas aos consórcios e engenheiros ambientais.
            </p>

            <form onSubmit={handleSaveReceptor} className="space-y-4">
              {paramEditSucesso && (
                <div className="bg-emerald-50 border border-emerald-200 text-success-green text-xs p-3.5 rounded flex items-center gap-2">
                  <CheckCircle size={16} />
                  <span>Configurações fiscais da Entidade Receptora salvas e atualizadas com sucesso em toda a plataforma.</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-outline uppercase">Razão Social Receptora</label>
                  <input
                    type="text"
                    required
                    value={receptorRazao}
                    onChange={(e) => setReceptorRazao(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-outline uppercase">CNPJ Receptor</label>
                  <input
                    type="text"
                    required
                    value={receptorCnpj}
                    onChange={(e) => setReceptorCnpj(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-outline uppercase">Licença de Operação (CETESB/SEMAD)</label>
                  <input
                    type="text"
                    required
                    value={receptorLicenca}
                    onChange={(e) => setReceptorLicenca(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-outline uppercase">Cadastro na CETESB</label>
                  <input
                    type="text"
                    required
                    value={receptorCetesb}
                    onChange={(e) => setReceptorCetesb(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-outline uppercase">CTF IBAMA</label>
                  <input
                    type="text"
                    required
                    value={receptorIbama}
                    onChange={(e) => setReceptorIbama(e.target.value)}
                    className="w-full bg-white border border-outline-variant rounded p-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="bg-industrial-blue-deep hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded transition cursor-pointer"
                >
                  Salvar Dados Receptora
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white border border-outline-variant rounded-lg p-6">
            <h3 className="text-lg font-bold text-on-surface font-sans mb-1">Valores por Tonelada por Município</h3>
            <p className="text-xs text-outline mb-4">
              Ajuste as taxas de repasse de reciclagem vigentes em tempo real. Novos cálculos serão gerados baseados nestas tarifas contratuais.
            </p>

            <div className="space-y-3.5">
              {Object.keys(valoresPrefeitura).map((cidade) => {
                const params = valoresPrefeitura[cidade];
                return (
                  <div key={cidade} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-slate-50 border border-outline-variant rounded">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-800 block">{cidade}</span>
                      <span className="text-[10px] text-outline block">Responsável: {params.nome_engenheiro_prefeitura} | {params.telefone_engenheiro}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2 sm:mt-0">
                      <span className="text-xs text-outline font-medium">Tarifa:</span>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2 flex items-center text-slate-400 text-xs font-bold">R$</span>
                        <input
                          type="number"
                          value={params.valor_por_tonelada}
                          disabled={usuarioLogado.perfil !== 'ADMINISTRADOR'}
                          onChange={(e) => onUpdateValorPrefeitura(cidade, Number(e.target.value))}
                          className="w-28 pl-7 pr-2 py-1 bg-white border border-outline-variant rounded text-xs font-bold text-slate-700 focus:outline-none focus:border-industrial-blue-deep disabled:bg-slate-100 disabled:text-slate-400"
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-500 font-mono">/ Ton</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
