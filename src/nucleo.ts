const PREFIXO = "app:multiatendimento-com-i-a:";
const CHAVE_API = PREFIXO + "integracoes:api";
const CHAVE_CANAL = PREFIXO + "integracoes:canal";
const BASE_URL_PADRAO = "https://api.openai.com/v1";
const MODELO_PADRAO = "gpt-4o-mini";
const agora = () => new Date().toISOString();
const novoId = () => crypto.randomUUID ? crypto.randomUUID() : "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
type Registro = { id: string; criado_em: string; atualizado_em: string };
type Objeto = Record<string, unknown>;
const ehObjeto = (valor: unknown): valor is Objeto => !!valor && typeof valor === "object" && !Array.isArray(valor);
function conferir(nome: string) { if (!/^[a-z0-9_]{1,40}$/.test(nome)) throw new Error(`Nome de coleção inválido: "${nome}".`); }
function ler<T extends Registro>(nome: string): T[] {
  try { const bruto = localStorage.getItem(PREFIXO + nome); if (bruto === null) return []; const valor: unknown = JSON.parse(bruto); if (!Array.isArray(valor) || valor.some((x) => !ehObjeto(x) || typeof x.id !== "string" || !x.id)) throw new Error(); return valor as T[]; }
  catch { throw new Error("Não foi possível ler os dados locais. Os dados existentes foram preservados."); }
}
function gravar(nome: string, dados: Registro[]) { try { localStorage.setItem(PREFIXO + nome, JSON.stringify(dados)); } catch { throw new Error("Sem espaço disponível no armazenamento deste navegador."); } }
export type ConfiguracaoApi = { apiKey: string; baseUrl: string; model: string };
export type ConfiguracaoCanal = { endpoint: string; token: string };
function lerObjeto(chave: string): Objeto {
  try { const raw = localStorage.getItem(chave); if (!raw) return {}; const valor: unknown = JSON.parse(raw); if (!ehObjeto(valor)) throw new Error(); return valor; }
  catch { throw new Error("Não foi possível ler as configurações locais de integração."); }
}
export function lerConfiguracaoApi(): ConfiguracaoApi {
  const v = lerObjeto(CHAVE_API) as Partial<ConfiguracaoApi>;
  return { apiKey: v.apiKey || import.meta.env.VITE_OPENAI_API_KEY || "", baseUrl: v.baseUrl || import.meta.env.VITE_OPENAI_BASE_URL || BASE_URL_PADRAO, model: v.model || import.meta.env.VITE_OPENAI_MODEL || MODELO_PADRAO };
}
export function salvarConfiguracaoApi(c: ConfiguracaoApi) {
  const baseUrl = c.baseUrl.trim().replace(/\/+$/, ""); let url: URL;
  try { url = new URL(baseUrl); } catch { throw new Error("Informe uma Base URL válida com http:// ou https://."); }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("A Base URL precisa usar HTTP ou HTTPS.");
  if (!c.model.trim()) throw new Error("Informe o nome do modelo.");
  try { localStorage.setItem(CHAVE_API, JSON.stringify({ apiKey: c.apiKey.trim(), baseUrl, model: c.model.trim() })); } catch { throw new Error("Não foi possível salvar as configurações."); }
}
export function lerConfiguracaoCanal(): ConfiguracaoCanal { const v = lerObjeto(CHAVE_CANAL) as Partial<ConfiguracaoCanal>; return { endpoint: v.endpoint || "", token: v.token || "" }; }
export function salvarConfiguracaoCanal(c: ConfiguracaoCanal) {
  const endpoint = c.endpoint.trim(); if (endpoint) { let url: URL; try { url = new URL(endpoint); } catch { throw new Error("Informe um endpoint HTTP/HTTPS válido."); } if (!["http:", "https:"].includes(url.protocol)) throw new Error("O endpoint precisa usar HTTP ou HTTPS."); }
  try { localStorage.setItem(CHAVE_CANAL, JSON.stringify({ endpoint, token: c.token.trim() })); } catch { throw new Error("Não foi possível salvar a integração de canal."); }
}
function endpointApi(base: string) { const url = base.replace(/\/+$/, ""); return url.endsWith("/chat/completions") ? url : url + "/chat/completions"; }
export async function perguntarIa(pergunta: string): Promise<string> {
  if (!pergunta.trim()) throw new Error("Não há contexto para gerar uma sugestão."); const c = lerConfiguracaoApi(); const local = ["localhost", "127.0.0.1", "::1"].includes(new URL(c.baseUrl).hostname);
  if (!c.apiKey && !local) throw new Error("Configure uma API Key em Ajustes antes de usar a IA.");
  let r: Response; try { r = await fetch(endpointApi(c.baseUrl), { method: "POST", headers: { "Content-Type": "application/json", ...(c.apiKey ? { Authorization: `Bearer ${c.apiKey}` } : {}) }, body: JSON.stringify({ model: c.model, messages: [{ role: "system", content: "Você é um assistente de atendimento. Redija respostas curtas, úteis e seguras. Não invente preços, estoque, prazos ou políticas; se não souber, oriente a transferência para uma pessoa." }, { role: "user", content: pergunta }] }) }); } catch { throw new Error("Falha de rede ao acessar a API de IA. Confira URL e disponibilidade."); }
  if (!r.ok) throw new Error(`A API de IA respondeu com erro HTTP ${r.status}. Confira chave, modelo e URL.`); const data: unknown = await r.json(); if (!ehObjeto(data) || !Array.isArray(data.choices)) throw new Error("Resposta incompatível com a API Chat Completions."); const content = (data.choices[0] as Objeto | undefined)?.message; if (!ehObjeto(content) || typeof content.content !== "string") throw new Error("A API não retornou texto."); return content.content;
}
export async function testarConexaoApi() { return perguntarIa("Responda somente: conexão OK"); }
export async function chamarCanal(payload: Objeto): Promise<void> {
  const c = lerConfiguracaoCanal(); if (!c.endpoint) throw new Error("Configure o endpoint do seu conector de mensagens em Ajustes.");
  let response: Response; try { response = await fetch(c.endpoint, { method: "POST", headers: { "Content-Type": "application/json", ...(c.token ? { Authorization: `Bearer ${c.token}` } : {}) }, body: JSON.stringify(payload) }); } catch { throw new Error("Não foi possível acessar o endpoint do canal. A resposta continua registrada como rascunho local."); }
  if (!response.ok) throw new Error(`O conector respondeu com HTTP ${response.status}. O envio não foi confirmado.`);
}
export const db = {
  observar(callback: () => void) { const fn = (e: StorageEvent) => { if (!e.key || e.key.startsWith(PREFIXO)) callback(); }; addEventListener("storage", fn); return () => removeEventListener("storage", fn); },
  colecao<T extends Registro>(nome: string) { return {
    listar: async (): Promise<T[]> => { conferir(nome); return ler<T>(nome); },
    obter: async (id: string): Promise<T | null> => { conferir(nome); return ler<T>(nome).find(x => x.id === id) ?? null; },
    criar: async (dados: Omit<T, keyof Registro>): Promise<T> => { conferir(nome); const lista = ler<T>(nome); const item = { ...dados, id: novoId(), criado_em: agora(), atualizado_em: agora() } as T; lista.unshift(item); gravar(nome, lista); return item; },
    atualizar: async (id: string, dados: Partial<T>): Promise<T> => { conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id); if (i < 0) throw new Error("Esse registro não existe mais."); lista[i] = { ...lista[i], ...dados, id: lista[i].id, criado_em: lista[i].criado_em, atualizado_em: agora() }; gravar(nome, lista); return lista[i]; },
    remover: async (id: string): Promise<void> => { conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id); if (i < 0) throw new Error("Esse registro não existe mais."); lista.splice(i, 1); gravar(nome, lista); },
  }; },
};
export const compartilhados = { colecao: db.colecao, observar: db.observar };
export const conexoes = { chamar: chamarCanal };
export const ia = { perguntar: perguntarIa };
export const arquivos = {
 async enviar(arquivo: Blob): Promise<{ id: string; url: string }> { if (!arquivo.type.startsWith("image/") || arquivo.type.includes("svg")) throw new Error("Envie uma imagem JPG, PNG, WebP ou GIF."); const url = await new Promise<string>((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Não foi possível ler a imagem.")); reader.readAsDataURL(arquivo); }); const id = novoId(); try { localStorage.setItem(PREFIXO+"arquivo:"+id,url); } catch { throw new Error("Sem espaço para salvar a imagem."); } return {id,url}; },
 async apagar(id: string) { localStorage.removeItem(PREFIXO+"arquivo:"+id); },
};
