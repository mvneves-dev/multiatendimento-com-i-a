import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { Dados } from "../lib/dados";
import { lerConfiguracaoApi, salvarConfiguracaoApi, testarConexaoApi, lerConfiguracaoCanal, salvarConfiguracaoCanal } from "../nucleo";

export function Ajustes({ d }: { d: Dados }) {
  const [confirma, setConfirma] = useState(false);
  const [api, setApi] = useState(() => lerConfiguracaoApi());
  const [canal, setCanal] = useState(() => lerConfiguracaoCanal());
  const [status, setStatus] = useState("");
  const [testando, setTestando] = useState(false);
  const input = "min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 text-sm";
  const testar = async () => { setTestando(true); setStatus(""); try { salvarConfiguracaoApi(api); setStatus(`API conectada: ${await testarConexaoApi()}`); } catch (e) { setStatus(e instanceof Error ? e.message : "Falha ao testar API."); } finally { setTestando(false); } };
  return <div className="mx-auto max-w-3xl space-y-4 p-4 pb-24 lg:max-w-6xl lg:p-8 lg:pb-8">
    <h2 className="text-lg font-semibold">Ajustes e integrações</h2>
    <section className="space-y-3 rounded-xl bg-white p-4"><div><h3 className="font-semibold">IA compatível com OpenAI</h3><p className="mt-1 text-sm text-stone-600">Configure OpenAI, Groq, OpenRouter ou Ollama. A chave fica neste navegador; sem chave, as funções locais seguem disponíveis.</p></div>
      <label className="block space-y-1 text-sm">API Key<input type="password" autoComplete="off" className={input} value={api.apiKey} onChange={e=>setApi({...api,apiKey:e.target.value})} placeholder="Chave do provedor" /></label>
      <label className="block space-y-1 text-sm">Base URL<input className={input} value={api.baseUrl} onChange={e=>setApi({...api,baseUrl:e.target.value})} /></label>
      <label className="block space-y-1 text-sm">Modelo<input className={input} value={api.model} onChange={e=>setApi({...api,model:e.target.value})} /></label>
      <div className="flex flex-wrap gap-2"><button onClick={()=>{try{salvarConfiguracaoApi(api);setStatus("Configuração de IA salva neste navegador.")}catch(e){setStatus(e instanceof Error?e.message:"Falha ao salvar.")}}} className="min-h-11 rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white">Salvar IA</button><button disabled={testando} onClick={()=>void testar()} className="min-h-11 rounded-lg border border-stone-300 px-4 text-sm">{testando?"Testando…":"Salvar e testar conexão"}</button></div>
      {status&&<p role="status" className="text-sm text-stone-700">{status}</p>}
    </section>
    <section className="space-y-3 rounded-xl bg-white p-4"><div><h3 className="font-semibold">Conector de mensagens</h3><p className="mt-1 text-sm text-stone-600">Informe um endpoint HTTP que aceite POST JSON no formato {`{ canal, telefone, mensagem, conversaId }`}. Um envio só será registrado como confirmado após resposta HTTP de sucesso. O endpoint deve permitir CORS para esta origem.</p></div>
      <label className="block space-y-1 text-sm">Endpoint do conector<input className={input} value={canal.endpoint} onChange={e=>setCanal({...canal,endpoint:e.target.value})} placeholder="https://seu-servidor.example/messages" /></label>
      <label className="block space-y-1 text-sm">Token do conector<input type="password" autoComplete="off" className={input} value={canal.token} onChange={e=>setCanal({...canal,token:e.target.value})} placeholder="Bearer token (opcional)" /></label>
      <button onClick={()=>{try{salvarConfiguracaoCanal(canal);setStatus("Configuração do conector salva neste navegador.")}catch(e){setStatus(e instanceof Error?e.message:"Falha ao salvar.")}}} className="min-h-11 rounded-lg border border-stone-300 px-4 text-sm">Salvar conector</button>
    </section>
    <div className="grid gap-4 lg:grid-cols-2"><div className="space-y-2 rounded-xl bg-white p-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-green-600"/>O que funciona localmente</h3><ul className="list-disc space-y-1 pl-5 text-sm text-stone-600"><li>Conversas, histórico, responsáveis, etiquetas, status e notas persistidos no navegador.</li><li>Busca, filtros, painel, roteiro e mensagem WhatsApp preparada para envio manual.</li><li>Sugestões de resposta com IA configurada, sempre revisadas antes de usar.</li></ul></div>
      <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4"><h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900"><AlertCircle className="h-4 w-4"/>Limites operacionais</h3><ul className="list-disc space-y-1 pl-5 text-sm text-amber-900"><li>Receber mensagens exige configurar o webhook no seu servidor; o navegador não hospeda um webhook público.</li><li>O conector precisa fornecer envio compatível e habilitar CORS para o site.</li><li>Instagram, site e e-mail não têm conectores nativos prontos neste projeto.</li><li>A chave inserida no navegador é acessível ao perfil local; para produção, use um backend para proteger segredos.</li></ul></div>
      <div className="space-y-2 rounded-xl bg-white p-4 lg:col-span-2"><h3 className="text-sm font-semibold">Dados de exemplo</h3>{d.temExemplos?(confirma?<div className="flex flex-wrap items-center gap-2 text-sm"><span>Apagar todas as conversas de exemplo?</span><button onClick={()=>{void d.apagarExemplos();setConfirma(false)}} className="min-h-[44px] rounded-lg bg-red-600 px-3 text-white">Sim, apagar</button><button onClick={()=>setConfirma(false)} className="min-h-[44px] px-3">Cancelar</button></div>:<><p className="text-sm text-stone-600">As conversas de exemplo servem para testar. Apague quando quiser começar.</p><button onClick={()=>setConfirma(true)} className="min-h-[44px] rounded-lg border border-red-300 px-4 text-sm font-medium text-red-700">Apagar exemplos</button></>):<p className="text-sm text-stone-500">Não há conversas de exemplo.</p>}</div>
    </div>
  </div>;
}
