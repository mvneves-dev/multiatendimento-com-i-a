import { format, isToday } from "date-fns";

export const MSG_LOJISTA =
  "Boa notícia! 👊 Temos uma equipe especializada pra atender lojistas e revendedores. Vou te conectar agora com o nosso time comercial que já te passa todas as condições de parceria! 🚀";

export const MSG_TRANSFERIR =
  "Perfeito! Vou te passar agora pra nossa Especialista, ela te passa valores e condições direitinho 👊";

export const RESPOSTAS: { titulo: string; texto: string }[] = [
  {
    titulo: "Boas-vindas",
    texto: "Olá! Tudo bem? Como posso ajudar você hoje?",
  },
  {
    titulo: "Entender a necessidade",
    texto:
      "Me conte o que você precisa e para quando. Assim verifico a melhor opção para você.",
  },
  {
    titulo: "Entender o projeto",
    texto: "Qual resultado você espera? Há algum detalhe importante para prepararmos o orçamento?",
  },
  {
    titulo: "Sobre valores",
    texto: "Os valores quem passa é a nossa Especialista, tá? Já vou te conectar com ela 😉",
  },
  { titulo: "Passar para Especialista", texto: MSG_TRANSFERIR },
  { titulo: "Passar para lojista", texto: MSG_LOJISTA },
];

export function detectarLogista(texto: string): boolean {
  const t = texto.toLowerCase();
  if (/minha loja|meus clientes|estoque|revend|lojista|parceir|desconto (pra|para) (a )?loja/.test(t)) return true;
  return /\b([2-9]|\d{2,})\s*(unidades|kits|carros|jogos)\b/.test(t);
}

export function horaCurta(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return isToday(d) ? format(d, "HH:mm") : format(d, "dd/MM/yyyy");
}

export function linkWhats(telefone: string | undefined, texto: string): string | null {
  if (!telefone) return null;
  let n = telefone.replace(/\D/g, "");
  if (n.length < 10) return null;
  if (n.length <= 11) n = "55" + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}
