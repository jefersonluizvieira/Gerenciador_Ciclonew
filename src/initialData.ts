/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LancamentoConsolidado, DadosEntidadeGeradora, DadosEntidadeReceptora, ParametrosFinanceiros, UsuarioAutenticado, PermissoesPerfil, Transferencia, Motorista } from './types';

export const RECEPTOR_PADRAO: DadosEntidadeReceptora = {
  razao_social: "CICLONEW RECICLAGEM LTDA. – ME / ECOPONTO GUAXUPÉ",
  cnpj: "60.236.574/0002-76",
  endereco: "Rua Sebastião Monteiro de Ferraz, 91",
  bairro: "Distrito Industrial",
  municipio: "Guaxupé",
  estado: "MG",
  cep: "37834-854",
  cadastro_cetesb: "456-0009010",
  licenca_operacao: "65001250",
  ctf_ibama: "5172946"
};

export const GERADORES_PADRAO: DadosEntidadeGeradora[] = [
  {
    razao_social: "Prefeitura Municipal de Tapiratiba",
    cnpj: "45.090.123/0001-02",
    endereco: "Rua Benedito de Araújo, 44",
    bairro: "Centro",
    municipio: "Tapiratiba",
    estado: "SP",
    cep: "13760-000",
    inscricao_estadual: "ISENTO"
  },
  {
    razao_social: "Prefeitura Municipal de Guaxupé",
    cnpj: "22.445.001/0001-15",
    endereco: "Av. Conde Ribeiro do Valle, 113",
    bairro: "Centro",
    municipio: "Guaxupé",
    estado: "MG",
    cep: "37800-000",
    inscricao_estadual: "ISENTO"
  },
  {
    razao_social: "Prefeitura Municipal de Mococa",
    cnpj: "08.234.555/0001-99",
    endereco: "Rua XV de Novembro, 360",
    bairro: "Centro",
    municipio: "Mococa",
    estado: "SP",
    cep: "13730-000",
    inscricao_estadual: "ISENTO"
  },
  {
    razao_social: "Prefeitura Municipal de São José do Rio Pardo",
    cnpj: "12.876.321/0001-44",
    endereco: "Praça dos Três Poderes, 1",
    bairro: "Centro",
    municipio: "São José do Rio Pardo",
    estado: "SP",
    cep: "13720-000",
    inscricao_estadual: "ISENTO"
  }
];

export const PARAMETROS_FINANCEIROS_PADRAO: Record<string, ParametrosFinanceiros> = {
  "Prefeitura Municipal de Tapiratiba": {
    valor_por_tonelada: 200.00,
    proximo_numero_ddr: "12402",
    nome_engenheiro_prefeitura: "Jean Engenheiro",
    email_engenheiro: "jean.ambiental@tapiratiba.sp.gov.br",
    telefone_engenheiro: "(19) 98877-6655"
  },
  "Prefeitura Municipal de Guaxupé": {
    valor_por_tonelada: 180.00,
    proximo_numero_ddr: "12403",
    nome_engenheiro_prefeitura: "Carlos Eduardo",
    email_engenheiro: "carlos.residuos@guaxupe.mg.gov.br",
    telefone_engenheiro: "(35) 99111-2233"
  },
  "Prefeitura Municipal de Mococa": {
    valor_por_tonelada: 210.00,
    proximo_numero_ddr: "12404",
    nome_engenheiro_prefeitura: "Amanda Costa",
    email_engenheiro: "amanda.meioambiente@mococa.sp.gov.br",
    telefone_engenheiro: "(19) 98222-3344"
  },
  "Prefeitura Municipal de São José do Rio Pardo": {
    valor_por_tonelada: 195.00,
    proximo_numero_ddr: "12405",
    nome_engenheiro_prefeitura: "Ricardo Silva",
    email_engenheiro: "ricardo.obras@sjriopardo.sp.gov.br",
    telefone_engenheiro: "(19) 97111-4455"
  }
};

export const INITIAL_LANCAMENTOS: LancamentoConsolidado[] = [
  {
    id: "LN-8842",
    status: "CONCLUÍDO",
    dados_entrada: {
      data: "2026-06-25",
      placa: "BRA-4J21",
      motorista: "Carlos Oliveira",
      raio_km: 45,
      municipio_coleta: "Tapiratiba",
      peso_ton: 8.295,
      ticket_pesagem_entrada: "G510",
      observacao: "Lote Tapiratiba 04-A | 145 unidades de pneus de caminhão"
    },
    dados_saida: {
      data: "2026-06-25",
      placa: "KLY-1A55",
      carreta_cacamba: "C-12",
      motorista: "Mauricio Pessini Jr.",
      pedagio: 12.50,
      destino: "Recicladora São Paulo",
      peso_ton: 8.295,
      ticket_pesagem_saida: "G511",
      observacao_interna: "Saída de material triturado"
    },
    dados_entidade_geradora: GERADORES_PADRAO[0], // Tapiratiba
    dados_entidade_receptora: RECEPTOR_PADRAO,
    parametros_financeiros: PARAMETROS_FINANCEIROS_PADRAO["Prefeitura Municipal de Tapiratiba"]
  },
  {
    id: "LN-8845",
    status: "CONCLUÍDO",
    dados_entrada: {
      data: "2026-06-26",
      placa: "GHT-9908",
      motorista: "João Silva",
      raio_km: 15,
      municipio_coleta: "Guaxupé",
      peso_ton: 12.10,
      ticket_pesagem_entrada: "G512",
      observacao: "Lote Guaxupé Centro | Campanha de Combate à Dengue"
    },
    dados_saida: {
      data: "2026-06-26",
      placa: "KLY-1A55",
      carreta_cacamba: "C-15",
      motorista: "Mauricio Pessini Jr.",
      pedagio: 0.00,
      destino: "Cofins Ambiental",
      peso_ton: 12.10,
      ticket_pesagem_saida: "G513",
      observacao_interna: "Pneus inteiros para co-processamento"
    },
    dados_entidade_geradora: GERADORES_PADRAO[1], // Guaxupé
    dados_entidade_receptora: RECEPTOR_PADRAO,
    parametros_financeiros: PARAMETROS_FINANCEIROS_PADRAO["Prefeitura Municipal de Guaxupé"]
  },
  {
    id: "LN-8850",
    status: "EM TRÂNSITO",
    dados_entrada: {
      data: "2026-06-28",
      placa: "KLY-1A55",
      motorista: "Ricardo Santos",
      raio_km: 35,
      municipio_coleta: "Mococa",
      peso_ton: 4.50,
      ticket_pesagem_entrada: "G514",
      observacao: "Coleta em Ecoponto de Mococa"
    },
    dados_saida: {
      data: "2026-06-28",
      placa: "ABC-1234",
      carreta_cacamba: "C-11",
      motorista: "Mauricio Pessini Jr.",
      pedagio: 14.20,
      destino: "Destino Final",
      peso_ton: 4.50,
      ticket_pesagem_saida: "G515",
      observacao_interna: "Pneus de passeio picados"
    },
    dados_entidade_geradora: GERADORES_PADRAO[2], // Mococa
    dados_entidade_receptora: RECEPTOR_PADRAO,
    parametros_financeiros: PARAMETROS_FINANCEIROS_PADRAO["Prefeitura Municipal de Mococa"]
  },
  {
    id: "LN-8852",
    status: "PESAGEM",
    dados_entrada: {
      data: "2026-06-30",
      placa: "ABC-1234",
      motorista: "Carlos Oliveira",
      raio_km: 55,
      municipio_coleta: "São José do Rio Pardo",
      peso_ton: 8.00,
      ticket_pesagem_entrada: "G516",
      observacao: "Carga recebida para triagem"
    },
    dados_saida: {
      data: "2026-06-30",
      placa: "PLO-8821",
      carreta_cacamba: "C-08",
      motorista: "Marcos Souza",
      pedagio: 10.00,
      destino: "Arteris",
      peso_ton: 8.00,
      ticket_pesagem_saida: "G517",
      observacao_interna: "Pneus de moto"
    },
    dados_entidade_geradora: GERADORES_PADRAO[3], // SJRP
    dados_entidade_receptora: RECEPTOR_PADRAO,
    parametros_financeiros: PARAMETROS_FINANCEIROS_PADRAO["Prefeitura Municipal de São José do Rio Pardo"]
  }
];

export function normalizarMunicipio(cidade: string, estado: string = "SP"): string {
  // Corrige grafia comum de municípios da região
  const mapa: Record<string, string> = {
    "tapiratiba": "Tapiratiba - SP",
    "guaxupe": "Guaxupé - MG",
    "guaxupé": "Guaxupé - MG",
    "mococa": "Mococa - SP",
    "sao jose do rio pardo": "São José do Rio Pardo - SP",
    "são josé do rio pardo": "São José do Rio Pardo - SP"
  };
  const chave = cidade.toLowerCase().trim();
  if (mapa[chave]) {
    return mapa[chave];
  }
  return `${cidade} - ${estado}`;
}

export function formatarDataExtenso(dataStr: string): string {
  if (!dataStr) return "";
  const partes = dataStr.split('-');
  if (partes.length !== 3) return dataStr;
  
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];
  
  const dia = parseInt(partes[2], 10);
  const mes = meses[parseInt(partes[1], 10) - 1];
  const ano = partes[0];
  
  return `${dia} de ${mes} de ${ano}`;
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

// Default Users and Permissions simulation for Access Control
export const USUARIOS_PADRAO = [
  {
    id: "USR-001",
    nome: "Mauricio Pessini",
    usuario: "admin",
    email: "admin@baraopneus.com.br",
    senha: "admin",
    perfil: "ADMINISTRADOR" as const,
    ativo: true,
    unidade: "Matriz - Adm"
  },
  {
    id: "USR-002",
    nome: "Carlos Silva",
    usuario: "carlos",
    email: "carlos@baraopneus.com.br",
    senha: "123",
    perfil: "OPERADOR_BALANCA" as const,
    turno: "Turno A",
    unidade: "Matriz",
    ativo: true
  },
  {
    id: "USR-003",
    nome: "Amanda Oliveira",
    usuario: "logistica",
    email: "logistica@baraopneus.com.br",
    senha: "log",
    perfil: "GERENTE_LOGISTICA" as const,
    turno: "Geral",
    unidade: "Matriz",
    ativo: true
  }
];

export const PERMISSOES_PADRAO: Record<string, PermissoesPerfil> = {
  ADMINISTRADOR: {
    criarLancamento: true,
    editarLancamento: true,
    excluirLancamento: true,
    gerenciarPrefeituras: true,
    gerarDocumentos: true,
    alterarParametros: true,
    configurarAcessos: true
  },
  OPERADOR_BALANCA: {
    criarLancamento: true,
    editarLancamento: true,
    excluirLancamento: false,
    gerenciarPrefeituras: false,
    gerarDocumentos: false,
    alterarParametros: false,
    configurarAcessos: false
  },
  GERENTE_LOGISTICA: {
    criarLancamento: false,
    editarLancamento: false,
    excluirLancamento: false,
    gerenciarPrefeituras: true,
    gerarDocumentos: true,
    alterarParametros: false,
    configurarAcessos: false
  }
};

export const INITIAL_TRANSFERENCIAS: Transferencia[] = [
  {
    id: "TR-5501",
    data: "2026-06-20",
    placa: "KLY-1A55",
    carreta_cacamba: "C-12",
    motorista: "Mauricio Pessini Jr.",
    destino: "Recicladora São Paulo - Matriz",
    peso_ton: 12.450,
    ticket_pesagem: "T-8801",
    observacao: "Pneus Mistos"
  },
  {
    id: "TR-5502",
    data: "2026-06-22",
    placa: "KLY-1A55",
    carreta_cacamba: "C-12",
    motorista: "Mauricio Pessini Jr.",
    destino: "Ecolub Destinação Final",
    peso_ton: 8.720,
    ticket_pesagem: "T-8802",
    observacao: "Sucatas"
  },
  {
    id: "TR-5503",
    data: "2026-06-25",
    placa: "AXD-9E99",
    carreta_cacamba: "CA-08",
    motorista: "Ricardo Pereira",
    destino: "Recicladora São Paulo - Matriz",
    peso_ton: 15.310,
    ticket_pesagem: "T-8803",
    observacao: "Pneus Grandes"
  }
];

export const MOTORISTAS_PADRAO: Motorista[] = [
  {
    id: 'MOT-001',
    nome: 'Carlos Oliveira',
    cnh: '12345678901',
    telefone: '(19) 99999-1111',
    email: 'carlos@empresa.com.br',
    ativo: true
  },
  {
    id: 'MOT-002',
    nome: 'Ricardo Pereira',
    cnh: '23456789012',
    telefone: '(19) 99999-2222',
    email: 'ricardo@empresa.com.br',
    ativo: true
  },
  {
    id: 'MOT-003',
    nome: 'João Silva',
    cnh: '34567890123',
    telefone: '(19) 99999-3333',
    email: 'joao@empresa.com.br',
    ativo: true
  },
  {
    id: 'MOT-004',
    nome: 'Ricardo Santos',
    cnh: '45678901234',
    telefone: '(19) 99999-4444',
    email: 'santos@empresa.com.br',
    ativo: true
  },
  {
    id: 'MOT-005',
    nome: 'Marcos Souza',
    cnh: '56789012345',
    telefone: '(19) 99999-5555',
    email: 'marcos@empresa.com.br',
    ativo: true
  },
  {
    id: 'MOT-006',
    nome: 'Mauricio Pessini Jr.',
    cnh: '67890123456',
    telefone: '(19) 99999-6666',
    email: 'mauricio@empresa.com.br',
    ativo: true
  }
];

