export type Base = { id: string; criado_em: string; atualizado_em: string };

export type Empresa = Base & {
  nome: string;
  categoria?: string;
  cidade?: string;
  bairro?: string;
  telefone?: string;
  site?: string;
  instagram?: string;
  nota_google?: number;
  avaliacoes_google?: number;
  observacao?: string;
  origem: "planilha" | "manual";
  saiu: boolean;
  exemplo?: boolean;
};

export type Status = "a_mandar" | "enviado" | "respondeu" | "reuniao" | "fechou" | "sem_interesse";

export const STATUS_ROTULO: Record<Status, string> = {
  a_mandar: "A mandar",
  enviado: "Enviado",
  respondeu: "Respondeu",
  reuniao: "Reunião",
  fechou: "Fechou",
  sem_interesse: "Sem interesse",
};

export type Contato = Base & {
  empresa_id: string;
  status: Status;
  sistema_sugerido?: string;
  mensagem?: string;
  enviado_em?: string;
  follow_up_em?: string;
  respondeu_em?: string;
  anotacao?: string;
  exemplo?: boolean;
};

export type Oferta = Base & {
  nome: string;
  para_quem: string;
  dor: string;
  resultado: string;
  exemplo?: boolean;
};

export type Config = Base & { chave: string; valor: string };

export type Tom = "amigavel" | "direto" | "formal";

export type Ajustes = {
  assinatura: string;
  cidade: string;
  limite: number;
  tom: Tom;
  followup: number;
};

export const AJUSTES_PADRAO: Ajustes = {
  assinatura: "Seu Nome, da Sua Empresa",
  cidade: "Campinas",
  limite: 15,
  tom: "amigavel",
  followup: 3,
};

export type NovaEmpresa = Omit<Empresa, "id" | "criado_em" | "atualizado_em">;
