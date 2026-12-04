import type { Autor, Conversa } from "./tipos";

type Semente = {
  min: number;
  conv: Omit<Conversa, "id" | "criado_em" | "atualizado_em" | "ultima_msg" | "ultima_em" | "exemplo">;
  msgs: [Autor, string][];
};

export const EXEMPLOS: Semente[] = [
  {
    min: 5,
    conv: {
      nome: "Rafael Souza", telefone: "(11) 98877-1020", canal: "whatsapp", status: "aberta",
      responsavel: "camila", perfil: "cliente", veiculo: "Hilux 2018", etiquetas: ["quente"], nao_lida: true,
    },
    msgs: [
      ["cliente", "Oi, vocês fazem suspensão a ar pra Hilux 2018?"],
      ["agente", "Oi! Aqui é a Camila, da ABCCAR Suspensões 😊 Fazemos sim! Você quer mais pelo conforto ou pelo visual?"],
      ["cliente", "Mais conforto, uso no dia a dia. Quanto fica o kit?"],
    ],
  },
  {
    min: 22,
    conv: {
      nome: "Marcos Auto Center", telefone: "(19) 99123-4455", canal: "whatsapp", status: "aberta",
      responsavel: "camila", perfil: "indefinido", etiquetas: [], nao_lida: true,
    },
    msgs: [["cliente", "Boa tarde, preciso de orçamento de 3 kits pra Gol G5 pra minha loja"]],
  },
  {
    min: 90,
    conv: {
      nome: "Juliana Alves", telefone: "(21) 97766-5544", canal: "instagram", status: "pendente",
      responsavel: "especialista", perfil: "cliente", veiculo: "Compass 2020", etiquetas: ["quente"], nao_lida: false,
    },
    msgs: [
      ["cliente", "Vi o vídeo de vocês, tem kit pra Compass 2020?"],
      ["agente", "Oi, Juliana! Aqui é a Camila 😊 Temos sim, a pronta entrega. Vou te passar pra nossa Especialista."],
      ["nota", "Transferida para a Especialista. Quer pagar no cartão."],
    ],
  },
  {
    min: 240,
    conv: {
      nome: "Visitante do site", canal: "site", status: "aberta",
      responsavel: "camila", perfil: "indefinido", etiquetas: ["fora do script"], nao_lida: true,
    },
    msgs: [["cliente", "Qual compressor vocês usam no kit?"]],
  },
  {
    min: 1500,
    conv: {
      nome: "Pedro Lima", telefone: "(31) 98800-2211", canal: "email", status: "resolvida",
      responsavel: "especialista", perfil: "cliente", veiculo: "Onix 2019", etiquetas: ["pós-venda"], nao_lida: false,
    },
    msgs: [
      ["cliente", "Meu mecânico já instalou o kit, ficou perfeito. Obrigado!"],
      ["agente", "Que bom, Pedro! Qualquer coisa é só chamar 🙌"],
    ],
  },
];
