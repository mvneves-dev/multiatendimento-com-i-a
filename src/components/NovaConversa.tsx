import { useState } from "react";
import { X } from "lucide-react";
import { CANAIS, type Canal } from "../lib/tipos";

type Props = {
  onFechar: () => void;
  onSalvar: (d: { nome: string; telefone?: string; canal: Canal; texto: string }) => Promise<boolean | void>;
};

export function NovaConversa({ onFechar, onSalvar }: Props) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [canal, setCanal] = useState<Canal>("whatsapp");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    if (nome.trim().length < 2) return setErro("Digite o nome do contato.");
    if (!texto.trim()) return setErro("Digite a mensagem que o cliente mandou.");
    if (salvando) return;
    setSalvando(true);
    setErro("");
    try {
      const ok = await onSalvar({ nome: nome.trim(), telefone: telefone.trim() || undefined, canal, texto: texto.trim() });
      if (ok !== false) onFechar();
      else setErro("A conversa não foi salva. Seus dados continuam aqui para tentar de novo.");
    } catch {
      setErro("A conversa não foi salva. Seus dados continuam aqui para tentar de novo.");
    } finally { setSalvando(false); }
  };

  const campo = "min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-orange-500";

  return (
    <div role="dialog" aria-modal="true" aria-label="Nova conversa" className="fixed inset-0 z-30 flex items-end justify-center bg-black/50 lg:items-center lg:p-6">
      <div className="max-h-[92dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-2xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:max-w-lg lg:rounded-2xl lg:p-6 lg:shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Nova conversa</h2>
          <button onClick={onFechar} className="flex h-11 w-11 shrink-0 items-center justify-center" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-stone-500">Registre aqui uma mensagem que chegou por qualquer canal.</p>
        <input className={campo} placeholder="Nome do contato" value={nome} onChange={(e) => setNome(e.target.value)} />
        <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          <input className={campo} placeholder="Telefone com DDD (opcional)" value={telefone} onChange={(e) => setTelefone(e.target.value)} inputMode="tel" />
          <select className={campo} value={canal} onChange={(e) => setCanal(e.target.value as Canal)}>
            {(Object.keys(CANAIS) as Canal[]).map((c) => (
              <option key={c} value={c}>{CANAIS[c]}</option>
            ))}
          </select>
        </div>
        <textarea className={`${campo} min-h-[90px] py-2`} placeholder="Mensagem do cliente" value={texto} onChange={(e) => setTexto(e.target.value)} />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button disabled={salvando} onClick={salvar} className="min-h-[48px] w-full rounded-lg bg-orange-600 font-semibold text-white">
          Criar conversa
        </button>
      </div>
    </div>
  );
}
