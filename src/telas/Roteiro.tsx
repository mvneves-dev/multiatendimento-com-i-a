import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { RESPOSTAS } from "../lib/regras";

const ETAPAS = [
  {
    t: "1. Detecção de lojista (sempre primeiro)",
    d: "Veja se a pessoa compra para ela ou representa uma empresa. Se for revenda, use Passar p/ lojista para encaminhar ao comercial.",
  },
  {
    t: "2. Cliente fora do script",
    d: "Se a pergunta estiver fora do que você sabe, registre uma nota e encaminhe ao responsável. Não invente preço, estoque, prazo ou condição.",
  },
  {
    t: "3. Recepção",
    d: "Cumprimente e pergunte o que a pessoa precisa. Faça uma pergunta por vez, em mensagens curtas.",
  },
  {
    t: "4. Qualificação",
    d: "Confirme a necessidade, o prazo e os detalhes para preparar uma solução. Consulte os dados do seu negócio antes de informar valores.",
  },
  {
    t: "5. Transferência",
    d: "Quando precisar de orçamento ou ajuda especializada, use Passar p/ Especialista. Registre o contexto para o cliente não precisar repetir tudo.",
  },
];

export function Roteiro() {
  const [copiado, setCopiado] = useState<string | null>(null);

  const copiar = async (titulo: string, texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(titulo);
      setTimeout(() => setCopiado(null), 1500);
    } catch {
      setCopiado(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 pb-24 lg:max-w-6xl lg:p-8 lg:pb-8">
      <div>
        <h2 className="text-lg font-semibold">Roteiro do atendimento</h2>
        <p className="text-sm text-stone-500">
          Guia para quem atende. Ajuste a mensagem ao seu negócio e revise antes de enviar.
        </p>
      </div>
      <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
        {ETAPAS.map((e) => (
          <div key={e.t} className="rounded-xl bg-white p-4">
            <p className="text-sm font-semibold">{e.t}</p>
            <p className="mt-1 text-sm text-stone-600">{e.d}</p>
          </div>
        ))}
      </div>
      <h3 className="pt-2 text-sm font-semibold uppercase tracking-wide text-stone-500">Respostas prontas</h3>
      <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
        {RESPOSTAS.map((r) => (
          <div key={r.titulo} className="rounded-xl bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{r.titulo}</p>
              <button
                onClick={() => copiar(r.titulo, r.texto)}
                className="flex min-h-[44px] items-center gap-1 rounded-lg border border-stone-300 px-3 text-sm"
              >
                {copiado === r.titulo ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                {copiado === r.titulo ? "Copiado" : "Copiar"}
              </button>
            </div>
            <p className="mt-1 text-sm text-stone-600">{r.texto}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
