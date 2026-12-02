/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { LancamentoConsolidado, Transferencia, DadosEntidadeGeradora, UsuarioAutenticado, Motorista, DocumentoDdr, DocumentoOs, PayloadEmissaoDocumento, PermissoesPerfil } from '../types';
import { PARAMETROS_FINANCEIROS_PADRAO } from '../initialData';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// Conditionally initialize to prevent runtime crashes if variables are missing
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = (): boolean => {
  return !!supabase;
};

// Testa se a conexão com o Supabase está realmente alcançável
export async function testSupabaseConnection(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Variáveis de ambiente VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não configuradas.' };
  }
  try {
    // Tenta uma consulta simples para validar conectividade e tabelas
    const { error } = await supabase.from('lancamentos').select('id', { head: true });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Erro desconhecido ao conectar ao Supabase.' };
  }
}

// 1. Fetch Users
export async function fetchUsuarios(): Promise<UsuarioAutenticado[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .order('nome');
  
  if (error) {
    console.error('Erro ao buscar usuários do Supabase:', error);
    throw error;
  }
  return data as UsuarioAutenticado[];
}

// 2. Insert/Update User
export async function saveUsuario(usuario: UsuarioAutenticado): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('usuarios')
    .upsert({
      id: usuario.id,
      nome: usuario.nome,
      usuario: usuario.usuario || null,
      email: usuario.email,
      perfil: usuario.perfil,
      senha: usuario.senha,
      turno: usuario.turno || null,
      unidade: usuario.unidade || null,
      ativo: usuario.ativo
    });

  if (error) {
    console.error('Erro ao salvar usuário no Supabase:', error);
    throw error;
  }
}

// 2b. Delete User
export async function deleteUsuarioFromDb(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('usuarios')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao deletar usuário no Supabase:', error);
    throw error;
  }
}

// 2c. Fetch permissions matrix per profile (JSONB column for forward compatibility)
export async function fetchPermissoesPerfil(): Promise<Record<string, PermissoesPerfil>> {
  if (!supabase) return {};
  try {
    const { data, error } = await supabase
      .from('permissoes_perfil')
      .select('perfil, permissoes');

    if (error) {
      console.warn('Tabela permissoes_perfil indisponível (migração pendente?):', error.message);
      return {};
    }

    const mapa: Record<string, PermissoesPerfil> = {};
    (data || []).forEach((row: any) => {
      if (row.perfil && row.permissoes) {
        mapa[row.perfil] = row.permissoes as PermissoesPerfil;
      }
    });
    return mapa;
  } catch (err) {
    console.warn('Falha ao carregar permissões; usando padrões locais.', err);
    return {};
  }
}

// 2d. Save the full permissions matrix
export async function savePermissoesPerfil(permissoes: Record<string, PermissoesPerfil>): Promise<void> {
  if (!supabase) return;
  const rows = Object.entries(permissoes).map(([perfil, valor]) => ({
    perfil,
    permissoes: valor
  }));

  const { error } = await supabase
    .from('permissoes_perfil')
    .upsert(rows, { onConflict: 'perfil' });

  if (error) {
    console.error('Erro ao salvar permissões no Supabase:', error);
    throw error;
  }
}

// 3. Fetch Geradores (Prefeituras) and sync the financial parameters map
export async function fetchGeradores(): Promise<DadosEntidadeGeradora[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('geradores')
    .select('*')
    .order('razao_social');

  if (error) {
    console.error('Erro ao buscar geradores do Supabase:', error);
    throw error;
  }

  // Update dynamic PARAMETROS_FINANCEIROS_PADRAO map
  data.forEach((g: any) => {
    PARAMETROS_FINANCEIROS_PADRAO[g.razao_social] = {
      valor_por_tonelada: Number(g.valor_por_tonelada),
      proximo_numero_ddr: g.proximo_numero_ddr || '12402',
      nome_engenheiro_prefeitura: g.nome_engenheiro_prefeitura || '',
      email_engenheiro: g.email_engenheiro || '',
      telefone_engenheiro: g.telefone_engenheiro || ''
    };
  });

  return data.map((g: any) => ({
    razao_social: g.razao_social,
    cnpj: g.cnpj,
    endereco: g.endereco || '',
    bairro: g.bairro || '',
    municipio: g.municipio,
    estado: g.estado,
    cep: g.cep || '',
    inscricao_estadual: g.inscricao_estadual || 'ISENTO'
  })) as DadosEntidadeGeradora[];
}

// 4. Save Gerador
export async function saveGerador(
  gerador: DadosEntidadeGeradora, 
  valorTon: number, 
  proximoDdr: string, 
  nomeEng: string, 
  emailEng: string, 
  telEng: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('geradores')
    .upsert({
      cnpj: gerador.cnpj,
      razao_social: gerador.razao_social,
      endereco: gerador.endereco,
      bairro: gerador.bairro,
      municipio: gerador.municipio,
      estado: gerador.estado,
      cep: gerador.cep,
      inscricao_estadual: gerador.inscricao_estadual,
      valor_por_tonelada: valorTon,
      proximo_numero_ddr: proximoDdr,
      nome_engenheiro_prefeitura: nomeEng,
      email_engenheiro: emailEng,
      telefone_engenheiro: telEng
    });

  if (error) {
    console.error('Erro ao salvar gerador no Supabase:', error);
    throw error;
  }

  // Sync locally
  PARAMETROS_FINANCEIROS_PADRAO[gerador.razao_social] = {
    valor_por_tonelada: valorTon,
    proximo_numero_ddr: proximoDdr,
    nome_engenheiro_prefeitura: nomeEng,
    email_engenheiro: emailEng,
    telefone_engenheiro: telEng
  };
}

// 5. Delete Gerador
export async function deleteGeradorFromDb(cnpj: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('geradores')
    .delete()
    .eq('cnpj', cnpj);

  if (error) {
    console.error('Erro ao deletar gerador no Supabase:', error);
    throw error;
  }
}

// 6. Fetch Transferencias
export async function fetchTransferencias(): Promise<Transferencia[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('transferencias')
    .select('*')
    .order('data', { ascending: false });

  if (error) {
    console.error('Erro ao buscar transferências do Supabase:', error);
    throw error;
  }
  return data.map((t: any) => ({
    id: t.id,
    data: t.data,
    placa: t.placa,
    carreta_cacamba: t.carreta_cacamba,
    motorista: t.motorista,
    destino: t.destino,
    peso_ton: Number(t.peso_ton),
    ticket_pesagem: t.ticket_pesagem,
    observacao: t.observacao
  })) as Transferencia[];
}

// 7. Save Transferencia
export async function saveTransferencia(transferencia: Transferencia): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('transferencias')
    .upsert({
      id: transferencia.id,
      data: transferencia.data,
      placa: transferencia.placa,
      carreta_cacamba: transferencia.carreta_cacamba,
      motorista: transferencia.motorista,
      destino: transferencia.destino,
      peso_ton: transferencia.peso_ton,
      ticket_pesagem: transferencia.ticket_pesagem,
      observacao: transferencia.observacao
    });

  if (error) {
    console.error('Erro ao salvar transferência no Supabase:', error);
    throw error;
  }
}

// 8. Delete Transferencia
export async function deleteTransferenciaFromDb(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('transferencias')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao deletar transferência no Supabase:', error);
    throw error;
  }
}

// 9. Fetch Lancamentos
export async function fetchLancamentos(): Promise<LancamentoConsolidado[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('lancamentos')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Erro ao buscar lançamentos do Supabase:', error);
    throw error;
  }
  
  return data.map((l: any) => ({
    id: l.id,
    status: l.status,
    dados_entrada: l.dados_entrada,
    dados_saida: l.dados_saida,
    dados_entidade_geradora: l.dados_entidade_geradora,
    dados_entidade_receptora: l.dados_entidade_receptora,
    parametros_financeiros: l.parametros_financeiros
  })) as LancamentoConsolidado[];
}

// 10. Save Lancamento
export async function saveLancamento(lancamento: LancamentoConsolidado): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('lancamentos')
    .upsert({
      id: lancamento.id,
      status: lancamento.status,
      dados_entrada: lancamento.dados_entrada,
      dados_saida: lancamento.dados_saida,
      dados_entidade_geradora: lancamento.dados_entidade_geradora,
      dados_entidade_receptora: lancamento.dados_entidade_receptora,
      parametros_financeiros: lancamento.parametros_financeiros
    });

  if (error) {
    console.error('Erro ao salvar lançamento no Supabase:', error);
    throw error;
  }
}

// --- Documentos (DDR / OS): registro de emissões ---

// Fetch documentos DDR (histórico)
export async function fetchDocumentosDdr(): Promise<DocumentoDdr[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('documentos_ddr')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Erro ao buscar documentos DDR no Supabase:', error);
    throw error;
  }
  return data.map((d: any) => ({
    id: d.id,
    data_emissao: d.data_emissao,
    ano: d.ano,
    gerador_razao_social: d.gerador_razao_social,
    peso_total: Number(d.peso_total),
    lancamentos_ids: d.lancamentos_ids || [],
    periodo_inicio: d.periodo_inicio,
    periodo_fim: d.periodo_fim
  }));
}

// Fetch documentos OS (histórico)
export async function fetchDocumentosOs(): Promise<DocumentoOs[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('documentos_os')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Erro ao buscar documentos OS no Supabase:', error);
    throw error;
  }
  return data.map((d: any) => ({
    id: d.id,
    data_emissao: d.data_emissao,
    gerador_razao_social: d.gerador_razao_social,
    peso_total: Number(d.peso_total),
    valor_total: Number(d.valor_total),
    lancamentos_ids: d.lancamentos_ids || [],
    periodo_inicio: d.periodo_inicio,
    periodo_fim: d.periodo_fim
  }));
}

// Emite (registra) um documento DDR — o ID gerado é o número do documento
export async function saveDocumentoDdr(payload: PayloadEmissaoDocumento, ano: number): Promise<DocumentoDdr> {
  if (!supabase) throw new Error('Supabase não configurado');
  const { data, error } = await supabase
    .from('documentos_ddr')
    .insert({
      data_emissao: payload.data_emissao,
      ano,
      gerador_razao_social: payload.gerador_razao_social,
      peso_total: payload.peso_total,
      lancamentos_ids: payload.lancamentos_ids,
      periodo_inicio: payload.periodo_inicio ?? null,
      periodo_fim: payload.periodo_fim ?? null
    })
    .select()
    .single();

  if (error) {
    console.error('Erro ao registrar documento DDR no Supabase:', error);
    throw error;
  }
  return {
    id: data.id,
    data_emissao: data.data_emissao,
    ano: data.ano,
    gerador_razao_social: data.gerador_razao_social,
    peso_total: Number(data.peso_total),
    lancamentos_ids: data.lancamentos_ids || [],
    periodo_inicio: data.periodo_inicio,
    periodo_fim: data.periodo_fim
  };
}

// Emite (registra) um documento OS — o ID gerado é o número do documento
export async function saveDocumentoOs(payload: PayloadEmissaoDocumento, valorTotal: number): Promise<DocumentoOs> {
  if (!supabase) throw new Error('Supabase não configurado');
  const { data, error } = await supabase
    .from('documentos_os')
    .insert({
      data_emissao: payload.data_emissao,
      gerador_razao_social: payload.gerador_razao_social,
      peso_total: payload.peso_total,
      valor_total: valorTotal,
      lancamentos_ids: payload.lancamentos_ids,
      periodo_inicio: payload.periodo_inicio ?? null,
      periodo_fim: payload.periodo_fim ?? null
    })
    .select()
    .single();

  if (error) {
    console.error('Erro ao registrar documento OS no Supabase:', error);
    throw error;
  }
  return {
    id: data.id,
    data_emissao: data.data_emissao,
    gerador_razao_social: data.gerador_razao_social,
    peso_total: Number(data.peso_total),
    valor_total: Number(data.valor_total),
    lancamentos_ids: data.lancamentos_ids || [],
    periodo_inicio: data.periodo_inicio,
    periodo_fim: data.periodo_fim
  };
}

// --- Motoristas ---

// Fetch motoristas
export async function fetchMotoristas(): Promise<Motorista[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('motoristas')
    .select('*')
    .order('nome');

  if (error) {
    console.error('Erro ao buscar motoristas do Supabase:', error);
    throw error;
  }
  return data.map((m: any) => ({
    id: m.id,
    nome: m.nome,
    cnh: m.cnh,
    telefone: m.telefone,
    email: m.email || '',
    ativo: m.ativo ?? true
  })) as Motorista[];
}

// Save motorista (insert or update)
export async function saveMotorista(motorista: Motorista): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('motoristas')
    .upsert({
      id: motorista.id,
      nome: motorista.nome,
      cnh: motorista.cnh,
      telefone: motorista.telefone,
      email: motorista.email || null,
      ativo: motorista.ativo
    });

  if (error) {
    console.error('Erro ao salvar motorista no Supabase:', error);
    throw error;
  }
}

// Delete motorista
export async function deleteMotoristaFromDb(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('motoristas')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao deletar motorista do Supabase:', error);
    throw error;
  }
}

// 11. Delete Lancamento
export async function deleteLancamentoFromDb(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('lancamentos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao deletar lançamento no Supabase:', error);
    throw error;
  }
}
