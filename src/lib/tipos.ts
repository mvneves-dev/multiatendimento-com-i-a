export type Canal = "whatsapp" | "instagram" | "site" | "email";
export type Status = "aberta" | "pendente" | "resolvida";
export type Responsavel = "camila" | "especialista" | "lojista";
export type Perfil = "indefinido" | "cliente" | "lojista";
export type Autor = "cliente" | "agente" | "nota";

type Base = { id: string; criado_em: string; atualizado_em: string };

export type Conversa = Base & {
  nome: string;
  telefone?: string;
  canal: Canal;
  status: Status;
  responsavel: Responsavel;
  perfil: Perfil;
  veiculo?: string;
  etiquetas: string[];
  nao_lida: boolean;
  ultima_msg: string;
  ultima_em: string;
  exemplo?: boolean;
};

export type Mensagem = Base & {
  conversa_id: string;
  autor: Autor;
  texto: string;
  em: string;
  exemplo?: boolean;
  envio?: "rascunho" | "confirmado";
};

export type Ajuste = Base & { chave: string };

export const CANAIS: Record<Canal, string> = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  site: "Site",
  email: "E-mail",
};

export const STATUS: Record<Status, string> = {
  aberta: "Aberta",
  pendente: "Pendente",
  resolvida: "Resolvida",
};

export const RESPONSAVEIS: Record<Responsavel, string> = {
  camila: "Atendente",
  especialista: "Especialista",
  lojista: "Time lojista",
};

export const ETIQUETAS = ["quente", "lojista", "fora do script", "pós-venda"];
