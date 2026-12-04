import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, SlidersHorizontal } from "lucide-react";
import { Acoes } from "../components/Acoes";
import { CanalIcone } from "../components/CanalIcone";
import { Compositor } from "../components/Compositor";
import { MSG_LOJISTA, detectarLogista, horaCurta } from "../lib/regras";
import { CANAIS, RESPONSAVEIS, type Autor, type Conversa as TConversa, type Mensagem } from "../lib/tipos";

type Props = {
  conversa: TConversa;
  mensagens: Mensagem[];
  onVoltar: () => void;
  onEnviar: (id: string, autor: Autor, texto: string, envio?: "rascunho" | "confirmado") => Promise<boolean | void>;
  onAtualizar: (id: string, patch: Partial<TConversa>) => Promise<boolean | void>;
  onRemover: (id: string) => Promise<boolean | void>;
};

export function Conversa({ conversa: c, mensagens, onVoltar, onEnviar, onAtualizar, onRemover }: Props) {
  const [texto, setTexto] = useState("");
  const [acoes, setAcoes] = useState(false);
  const fim = useRef<HTMLDivElement>(null);

  const lista = useMemo(
    () => mensagens.filter((m) => m.conversa_id === c.id).sort((a, b) => a.em.localeCompare(b.em)),
    [mensagens, c.id]
  );

  useEffect(() => {
    setTexto("");
  }, [c.id]);
  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [lista.length, c.id]);

  const sinalLojista =
    c.perfil !== "lojista" && lista.some((m) => m.autor === "cliente" && detectarLogista(m.texto));

  const paraLojista = async () => {
    const et = c.etiquetas.includes("lojista") ? c.etiquetas : [...c.etiquetas, "lojista"];
    if (await onAtualizar(c.id, { responsavel: "lojista", perfil: "lojista", etiquetas: et, status: "pendente" }) === false) return;
    if (await onEnviar(c.id, "nota", "Transferido para o time comercial de lojistas.") === false) return;
    setTexto(MSG_LOJISTA);
  };

  return (
    <div className="flex min-h-full flex-col bg-white lg:h-full lg:min-h-0">
      <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b border-stone-200 bg-white p-2 lg:px-4">
        <button onClick={onVoltar} className="flex h-11 w-11 shrink-0 items-center justify-center lg:hidden" aria-label="Voltar">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{c.nome}</p>
          <p className="flex items-center gap-1 truncate text-xs text-stone-500">
            <CanalIcone canal={c.canal} className="h-3 w-3" /> {CANAIS[c.canal]}
            {c.veiculo ? ` · ${c.veiculo}` : ""} · {RESPONSAVEIS[c.responsavel]}
          </p>
        </div>
        <button
          onClick={() => setAcoes(!acoes)}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${acoes ? "bg-orange-100 text-orange-700" : ""}`}
          aria-label="Ações da conversa" aria-expanded={acoes}
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      </header>

      {acoes && (
        <Acoes
          conversa={c}
          onAtualizar={(p) => onAtualizar(c.id, p)}
          onNota={(t) => onEnviar(c.id, "nota", t)}
          onRascunho={setTexto}
          onRemover={async () => {
            if (await onRemover(c.id) !== false) onVoltar();
          }}
        />
      )}

      {sinalLojista && (
        <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">
            <p>Esta conversa parece ser de lojista (loja, revenda ou vários kits).</p>
            <button onClick={paraLojista} className="mt-2 min-h-[44px] rounded-lg bg-amber-600 px-3 font-medium text-white">
              Passar para o time de lojistas
            </button>
          </div>
        </div>
      )}

      <div className="min-h-32 flex-1 space-y-2 lg:min-h-0 lg:overflow-y-auto bg-stone-100 p-3 lg:p-6">
        {lista.map((m) => (
          <div key={m.id} className={`flex ${m.autor === "cliente" ? "justify-start" : "justify-end"}`}>
            <div
              className={`min-w-0 max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm lg:max-w-[65%] ${
                m.autor === "cliente"
                  ? "bg-white text-stone-900"
                  : m.autor === "nota"
                  ? "border border-amber-300 bg-amber-100 text-amber-900"
                  : "bg-stone-900 text-white"
              }`}
            >
              {m.autor === "nota" && <p className="mb-0.5 text-[10px] font-semibold uppercase">Nota interna</p>}
              <p className="whitespace-pre-wrap">{m.texto}</p>
              <p className="mt-1 text-right text-[10px] opacity-60">{m.autor === "agente" ? `${m.envio === "confirmado" ? "Enviado" : "Rascunho local"} · ` : ""}{horaCurta(m.em)}</p>
            </div>
          </div>
        ))}
        <div ref={fim} />
      </div>

      <Compositor conversa={c} texto={texto} setTexto={setTexto} onEnviar={(t, a, envio) => onEnviar(c.id, a, t, envio)} />
    </div>
  );
}
