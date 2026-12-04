import { useState } from "react";
import { ArrowRightLeft, Store, Trash2, Undo2 } from "lucide-react";
import { ETIQUETAS, STATUS, type Conversa, type Status } from "../lib/tipos";
import { MSG_LOJISTA, MSG_TRANSFERIR } from "../lib/regras";

type Props = {
  conversa: Conversa;
  onAtualizar: (patch: Partial<Conversa>) => Promise<boolean | void>;
  onNota: (texto: string) => Promise<boolean | void>;
  onRascunho: (texto: string) => void;
  onRemover: () => Promise<boolean | void>;
};

export function Acoes({ conversa: c, onAtualizar, onNota, onRascunho, onRemover }: Props) {
  const [confirma, setConfirma] = useState(false);
  const btn = "flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium";

  const paraEspecialista = async () => {
    await onAtualizar({ responsavel: "especialista", perfil: "cliente", status: "pendente" });
    await onNota("Transferido para a Especialista (cliente final).");
    onRascunho(MSG_TRANSFERIR);
  };
  const paraLojista = async () => {
    const et = c.etiquetas.includes("lojista") ? c.etiquetas : [...c.etiquetas, "lojista"];
    await onAtualizar({ responsavel: "lojista", perfil: "lojista", etiquetas: et, status: "pendente" });
    await onNota("Transferido para o time comercial de lojistas.");
    onRascunho(MSG_LOJISTA);
  };
  const alternarEtiqueta = (e: string) =>
    onAtualizar({ etiquetas: c.etiquetas.includes(e) ? c.etiquetas.filter((x) => x !== e) : [...c.etiquetas, e] });

  return (
    <div className="space-y-3 border-b border-stone-200 bg-stone-50 p-3 text-stone-800">
      <div className="flex gap-2">
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <button
            key={s}
            onClick={() => onAtualizar({ status: s })}
            className={`${btn} flex-1 ${c.status === s ? "border-orange-600 bg-orange-600 text-white" : "border-stone-300 bg-white"}`}
          >
            {STATUS[s]}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <button onClick={paraEspecialista} className={`${btn} border-stone-900 bg-stone-900 text-white`}>
          <ArrowRightLeft className="h-4 w-4" /> Passar p/ Especialista
        </button>
        <button onClick={paraLojista} className={`${btn} border-stone-300 bg-white`}>
          <Store className="h-4 w-4" /> Passar p/ lojista
        </button>
        <button
          onClick={() => onAtualizar({ responsavel: "camila" })}
          disabled={c.responsavel === "camila"}
          className={`${btn} border-stone-300 bg-white disabled:opacity-40`}
        >
          <Undo2 className="h-4 w-4" /> Voltar p/ atendente
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {ETIQUETAS.map((e) => (
          <button
            key={e}
            onClick={() => alternarEtiqueta(e)}
            className={`min-h-[44px] rounded-full border px-3 text-xs ${
              c.etiquetas.includes(e) ? "border-orange-600 bg-orange-100 text-orange-800" : "border-stone-300 bg-white"
            }`}
          >
            {e}
          </button>
        ))}
      </div>
      {confirma ? (
        <div className="flex items-center gap-2 text-sm">
          <span>Apagar esta conversa?</span>
          <button onClick={onRemover} className="min-h-[44px] rounded-lg bg-red-600 px-3 text-white">Sim, apagar</button>
          <button onClick={() => setConfirma(false)} className="min-h-[44px] px-3">Cancelar</button>
        </div>
      ) : (
        <button onClick={() => setConfirma(true)} className="flex min-h-[44px] items-center gap-2 text-sm text-red-600">
          <Trash2 className="h-4 w-4" /> Apagar conversa
        </button>
      )}
    </div>
  );
}
