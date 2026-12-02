/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DadosEntrada {
  data: string; // YYYY-MM-DD
  placa: string;
  motorista: string;
  raio_km: number;
  municipio_coleta: string;
  peso_ton: number;
  ticket_pesagem_entrada: string;
  observacao?: string;
  tipo_residuo?: string;
}

export interface DadosSaida {
  data: string;
  placa: string;
  carreta_cacamba: string;
  motorista: string;
  pedagio: number;
  destino: string;
  peso_ton: number;
  ticket_pesagem_saida: string;
  observacao_interna?: string;
}

export interface DadosEntidadeGeradora {
  razao_social: string;
  cnpj: string;
  endereco: string;
  bairro: string;
  municipio: string;
  estado: string;
  cep: string;
  inscricao_estadual: string;
}

export interface DadosEntidadeReceptora {
  razao_social: string;
  cnpj: string;
  endereco: string;
  bairro: string;
  municipio: string;
  estado: string;
  cep: string;
  cadastro_cetesb: string;
  licenca_operacao: string;
  ctf_ibama: string;
}

export interface ParametrosFinanceiros {
  valor_por_tonelada: number;
  proximo_numero_ddr: string;
  nome_engenheiro_prefeitura: string;
  email_engenheiro: string;
  telefone_engenheiro: string;
}

export interface DocumentoDdr {
  id: number; // número do documento (identity da tabela)
  data_emissao: string; // YYYY-MM-DD (Brasília)
  ano: number; // ano de emissão (ex.: 2026 -> exibe /26)
  gerador_razao_social: string;
  peso_total: number;
  lancamentos_ids: string[];
  periodo_inicio?: string | null;
  periodo_fim?: string | null;
}

export interface DocumentoOs {
  id: number; // número do documento (identity da tabela)
  data_emissao: string; // YYYY-MM-DD (Brasília)
  gerador_razao_social: string;
  peso_total: number;
  valor_total: number;
  lancamentos_ids: string[];
  periodo_inicio?: string | null;
  periodo_fim?: string | null;
}

export interface PayloadEmissaoDocumento {
  data_emissao: string;
  gerador_razao_social: string;
  peso_total: number;
  lancamentos_ids: string[];
  periodo_inicio?: string | null;
  periodo_fim?: string | null;
}

export type PerfilUsuario = 'ADMINISTRADOR' | 'OPERADOR_BALANCA' | 'GERENTE_LOGISTICA';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  usuario?: string; // login do usuário (ex.: "admin")
  email: string;
  perfil: PerfilUsuario;
  senha?: string; // para fins de simulação de login
  turno?: string;
  unidade?: string;
  ativo: boolean;
}

export interface PermissoesPerfil {
  criarLancamento: boolean;
  editarLancamento: boolean;
  excluirLancamento: boolean;
  gerenciarPrefeituras: boolean;
  gerarDocumentos: boolean;
  alterarParametros: boolean;
  configurarAcessos: boolean;
}

// Consolidado do Supabase / Lancamento
export interface LancamentoConsolidado {
  id: string; // Ex: #LN-8842
  dados_entrada: DadosEntrada;
  dados_saida: DadosSaida;
  dados_entidade_geradora: DadosEntidadeGeradora;
  dados_entidade_receptora: DadosEntidadeReceptora;
  parametros_financeiros: ParametrosFinanceiros;
  status: 'CONCLUÍDO' | 'EM TRÂNSITO' | 'PESAGEM' | 'PENDENTE';
}

export type ObservacaoTransferencia = 'Pneus Mistos' | 'Pneus Passeio' | 'Pneus Grandes' | 'Sucatas' | 'Câmaras de Ar';

export interface Transferencia {
  id: string;
  data: string;
  placa: string;
  carreta_cacamba: string;
  motorista: string;
  destino: string;
  peso_ton: number;
  ticket_pesagem: string;
  observacao: ObservacaoTransferencia;
}

// Cadastro de Motoristas
export interface Motorista {
  id: string;
  nome: string;
  cnh: string;
  telefone: string;
  email: string;
  ativo: boolean;
  created_at?: string;
}
