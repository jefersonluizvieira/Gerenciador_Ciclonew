/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shield, Key, User, Lock, CheckCircle2, AlertCircle, PlayCircle } from 'lucide-react';
import { UsuarioAutenticado } from '../types';
import { USUARIOS_PADRAO } from '../initialData';
import { fetchUsuarios, isSupabaseConfigured } from '../lib/supabase';

interface LoginProps {
  onLoginSuccess: (usuario: UsuarioAutenticado) => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const supabaseConfigurado = isSupabaseConfigured();
  const [loginInput, setLoginInput] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [carregandoUsuarios, setCarregandoUsuarios] = useState(supabaseConfigurado);
  const [usuariosDisponiveis, setUsuariosDisponiveis] = useState<UsuarioAutenticado[]>(
    supabaseConfigurado ? [] : [...USUARIOS_PADRAO]
  );

  // Carrega os usuários reais da tabela do Supabase para autenticar.
  // No modo local (sem Supabase), usa a lista de demonstração.
  useEffect(() => {
    let cancelled = false;
    if (supabaseConfigurado) {
      fetchUsuarios()
        .then((lista) => {
          if (cancelled) return;
          setUsuariosDisponiveis(lista);
          setCarregandoUsuarios(false);
        })
        .catch(() => {
          if (cancelled) return;
          setUsuariosDisponiveis([]);
          setCarregandoUsuarios(false);
          setError('Não foi possível carregar os usuários do banco de dados. Verifique a conexão com o Supabase.');
        });
    }
    return () => {
      cancelled = true;
    };
  }, [supabaseConfigurado]);

  const autenticar = (termo: string, senhaDigitada: string): UsuarioAutenticado | null => {
    const t = termo.trim().toLowerCase();
    return (
      usuariosDisponiveis.find((u) => {
        const login = (u.usuario || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        return (login === t || email === t) && u.senha === senhaDigitada;
      }) || null
    );
  };

  const concluirLogin = (usr: UsuarioAutenticado) => {
    onLoginSuccess({
      id: usr.id,
      nome: usr.nome,
      usuario: usr.usuario,
      email: usr.email,
      perfil: usr.perfil,
      turno: usr.turno || (usr.perfil === 'OPERADOR_BALANCA' ? 'Turno A' : undefined),
      unidade: usr.unidade || 'Matriz',
      ativo: true
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (carregandoUsuarios) {
      setError('Carregando o cadastro de usuários. Aguarde alguns instantes e tente novamente.');
      return;
    }

    setLoading(true);

    // Simula um delay pequeno de rede para dar feedback visual profissional
    setTimeout(() => {
      const usuarioEncontrado = autenticar(loginInput, senha);

      if (usuarioEncontrado) {
        if (!usuarioEncontrado.ativo) {
          setError('Este usuário está inativo no sistema. Contate o Administrador.');
          setLoading(false);
          return;
        }
        concluirLogin(usuarioEncontrado);
      } else {
        setError('Usuário ou senha incorretos. Tente novamente.');
      }
      setLoading(false);
    }, 800);
  };

  const handleQuickLogin = (usr: UsuarioAutenticado) => {
    setError(null);

    if (!usr.ativo) {
      setError('Este usuário está inativo no sistema. Contate o Administrador.');
      return;
    }

    setLoginInput(usr.usuario || usr.email);
    setSenha(usr.senha || '');

    setLoading(true);
    setTimeout(() => {
      concluirLogin(usr);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#f3f7fa] flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow-xl overflow-hidden border border-slate-200 flex flex-col md:flex-row">
        
        {/* Painel Esquerdo - Informativo do Sistema */}
        <div className="md:w-5/12 bg-industrial-blue-deep text-white p-8 flex flex-col justify-between relative overflow-hidden">
          {/* Background decorative grid */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white rounded flex items-center justify-center shadow-md border border-automation-azure p-1.5">
                <img
                  src="/logo-ciclonew.png"
                  alt="Ciclonew Reciclagem"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="font-extrabold text-xl tracking-tight leading-tight">
                  Ciclonew Reciclagem
                </h1>
                <span className="text-[10px] font-bold tracking-widest text-[#88b0eb] uppercase font-mono">
                  SISTEMA DE CONTROLE GERAL
                </span>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <h2 className="text-lg font-bold text-slate-100">Controle de Acesso & Segurança</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Este portal é restrito a funcionários autorizados da Ciclonew Reciclagem Ltda. 
                Cada nível de acesso possui privilégios específicos para lançamentos, balança, parâmetros fiscais e faturamento.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-slate-700 space-y-2.5">
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Módulo Balança:</strong> Restrito a Operadores para pesagem de cargas e lançamentos rápidos.</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Módulo Faturamento:</strong> Gerentes e Administradores com emissão de DDRs e notas.</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Configurações:</strong> Apenas Administrador pode redefinir taxas fiscais e gerenciar contas de usuários.</span>
            </div>
          </div>

          <div className="relative z-10 pt-4 text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>v1.2.4 SECURE SYSTEM</span>
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
          </div>
        </div>

        {/* Painel Direito - Formulário de Login */}
        <div className="flex-1 p-8 md:p-10 flex flex-col justify-center space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Efetuar Login</h2>
            <p className="text-xs text-slate-500 mt-1">Identifique-se para acessar suas ferramentas operacionais.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3.5 rounded flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="usuario" className="block text-xs font-bold text-slate-700">
                Usuário
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <User size={16} />
                </span>
                <input
                  id="usuario"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="ex.: admin"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded text-sm focus:outline-none focus:border-industrial-blue-deep focus:bg-white transition-all text-slate-800"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="senha" className="block text-xs font-bold text-slate-700">
                  Senha
                </label>
                <a href="#" onClick={(e) => { e.preventDefault(); alert("Contate o administrador do sistema para redefinir sua senha."); }} className="text-[10px] text-slate-500 hover:underline">
                  Esqueceu a senha?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock size={16} />
                </span>
                <input
                  id="senha"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded text-sm focus:outline-none focus:border-industrial-blue-deep focus:bg-white transition-all text-slate-800"
                />
              </div>
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              disabled={loading || carregandoUsuarios}
              className="w-full bg-industrial-blue-deep hover:bg-slate-800 text-white font-semibold text-sm py-2.5 rounded shadow-sm hover:shadow transition duration-150 cursor-pointer flex items-center justify-center gap-2"
            >
              {carregandoUsuarios ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Carregando usuários...</span>
                </>
              ) : loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Autenticando...</span>
                </>
              ) : (
                <>
                  <Key size={16} />
                  <span>Acessar Painel</span>
                </>
              )}
            </button>
          </form>

          {/* Atalhos locais de teste — exibidos apenas quando o Supabase não está configurado */}
          {!isSupabaseConfigured() && (
            <div className="pt-6 border-t border-slate-100">
              <div className="flex items-center gap-1.5 mb-3">
                <Shield size={14} className="text-slate-500" />
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Acesso Rápido de Teste</span>
              </div>

              <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                Modo local (sem banco conectado). Escolha um dos usuários abaixo para validar as funcionalidades restritas e parâmetros:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {usuariosDisponiveis.filter((u) => u.ativo).slice(0, 3).map((usr) => (
                  <button
                    key={usr.id}
                    type="button"
                    onClick={() => handleQuickLogin(usr)}
                    className="flex flex-col items-start p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[11px] font-extrabold text-slate-700 truncate group-hover:text-industrial-blue-deep transition">
                        {usr.nome.split(' ')[0]}
                      </span>
                      <PlayCircle size={12} className="text-slate-400 group-hover:text-industrial-blue-deep shrink-0 ml-1" />
                    </div>
                    <span className="text-[9px] font-mono text-slate-500 mt-1 uppercase bg-slate-200/60 px-1 rounded">
                      {usr.perfil.replace('_', ' ')}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 mt-0.5">
                      Usuário: <code className="font-bold">{usr.usuario || usr.email}</code>
                    </span>
                    <span className="text-[8px] font-mono text-slate-400">
                      Senha: <code className="font-bold">{usr.senha}</code>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
