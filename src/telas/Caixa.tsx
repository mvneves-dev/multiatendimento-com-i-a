import PrepararCanais from "../components/PrepararCanais";
import { useMemo, useState } from "react";
import { Inbox, Plus, Search } from "lucide-react";
import { CanalIcone } from "../components/CanalIcone";
import { NovaConversa } from "../components/NovaConversa";
import { horaCurta } from "../lib/regras";
import type { Dados } from "../lib/dados";
import { RESPONSAVEIS, STATUS, type Responsavel, type Status } from "../lib/tipos";
import { Conversa } from "./Conversa";

const COR: Record<Status, string> = {
  aberta: "bg-green-100 text-green-800",
  pendente: "bg-amber-100 text-amber-800",
  resolvida: "bg-stone-200 text-stone-600",
};

type Props = { d: Dados; selecionado: string | null; setSelecionado: (id: string | null) => void };

export function Caixa({ d, selecionado, setSelecionado }: Props) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState<Status | "todas">("aberta");
  const [resp, setResp] = useState<Responsavel | "todos">("todos");
  const [novo, setNovo] = useState(false);
  const [soNaoLidas, setSoNaoLidas] = useState(false);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return d.conversas
      .filter((c) => !soNaoLidas || c.nao_lida)
      .filter((c) => (status === "todas" ? true : c.status === status))
      .filter((c) => (resp === "todos" ? true : c.responsavel === resp))
      .filter((c) => !q || `${c.nome} ${c.veiculo ?? ""} ${c.ultima_msg}`.toLowerCase().includes(q))
      .sort((a, b) => b.ultima_em.localeCompare(a.ultima_em));
  }, [d.conversas, busca, status, resp, soNaoLidas]);

  const atual = d.conversas.find((c) => c.id === selecionado) ?? null;

  const abrir = (id: string, naoLida: boolean) => {
    setSelecionado(id);
    if (naoLida) d.atualizar(id, { nao_lida: false });
  };

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[400px_1fr]">
      <section className={`min-h-0 flex-col overflow-y-auto border-r lg:overflow-hidden border-stone-200 bg-white ${atual ? "hidden lg:flex" : "flex"}`}>
        <div className="shrink-0 space-y-2 border-b border-stone-200 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="font-semibold">Fila de atendimento</h1><span className="text-xs text-stone-500">{lista.length} conversas</span></div>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={soNaoLidas} onChange={e => setSoNaoLidas(e.target.checked)} className="h-4 w-4" />SÃ³ nÃ£o lidas neste filtro</label>
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-stone-400" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar nome ou mensagem"
                className="min-h-[44px] w-full rounded-lg border border-stone-300 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </label>
            <button onClick={() => setNovo(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white" aria-label="Nova conversa">
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(["aberta", "pendente", "resolvida", "todas"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`min-h-[44px] shrink-0 rounded-full px-3 text-sm ${status === s ? "bg-stone-900 text-white" : "bg-stone-100"}`}
              >
                {s === "todas" ? "Todas" : STATUS[s] + "s"}
              </button>
            ))}
          </div>
          <select
            value={resp}
            onChange={(e) => setResp(e.target.value as Responsavel | "todos")}
            className="min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            <option value="todos">Todos os responsÃ¡veis</option>
            {(Object.keys(RESPONSAVEIS) as Responsavel[]).map((r) => (
              <option key={r} value={r}>{RESPONSAVEIS[r]}</option>
            ))}
          </select>
        </div>

        <div className="shrink-0 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {lista.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">
              <Inbox className="mx-auto mb-2 h-8 w-8 text-stone-300" />
              {d.conversas.length === 0
                ? "Nenhuma conversa ainda. Toque no + para registrar a primeira mensagem de um cliente."
                : "Nenhuma conversa com esses filtros."}
            </div>
          ) : (
            lista.map((c) => (
              <button
                key={c.id}
                onClick={() => abrir(c.id, c.nao_lida)}
                className={`flex min-h-[72px] w-full items-center gap-3 border-b border-stone-100 p-3 text-left lg:hover:bg-stone-50 ${
                  c.id === selecionado ? "bg-orange-50 lg:hover:bg-orange-50" : ""
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-900 font-semibold text-white">
                  {c.nome.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className={`truncate text-sm ${c.nao_lida ? "font-bold" : "font-medium"}`}>{c.nome}</span>
                    <CanalIcone canal={c.canal} className="h-3 w-3 shrink-0 text-stone-400" />
                    <span className="ml-auto shrink-0 text-[11px] text-stone-400">{horaCurta(c.ultima_em)}</span>
                  </span>
                  <span className="block truncate text-xs text-stone-500">{c.ultima_msg}</span>
                  <span className="mt-1 flex items-center gap-1.5">
                    <span className={`rounded-full px-2 text-[10px] font-medium ${COR[c.status]}`}>{STATUS[c.status]}</span>
                    <span className="text-[10px] text-stone-500">{RESPONSAVEIS[c.responsavel]}</span>
                    {c.nao_lida && <span className="ml-auto h-2.5 w-2.5 rounded-full bg-orange-600" />}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className={`min-h-0 overflow-y-auto ${atual ? "block" : "hidden lg:block"}`}>
        {atual ? (
          <Conversa
            conversa={atual}
            mensagens={d.mensagens}
            onVoltar={() => setSelecionado(null)}
            onEnviar={d.enviar}
            onAtualizar={d.atualizar}
            onRemover={d.remover}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-stone-100 p-8 text-center text-sm text-stone-500">
            <PrepararCanais />
          </div>
        )}
      </section>

      {novo && <NovaConversa onFechar={() => setNovo(false)} onSalvar={d.criar} />}
    </div>
  );
}


