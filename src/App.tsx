import { useState } from "react";
import { Abas, type Aba } from "./components/Abas";
import { MenuLateral } from "./components/MenuLateral";
import { useDados } from "./lib/dados";
import { Ajustes } from "./telas/Ajustes";
import { Caixa } from "./telas/Caixa";
import { Painel } from "./telas/Painel";
import { Roteiro } from "./telas/Roteiro";

export default function App() {
  const d = useDados();
  const [aba, setAba] = useState<Aba>("caixa");
  const [selecionado, setSelecionado] = useState<string | null>(null);

  if (d.carregando) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">Carregando atendimento...</main>;
  }

  if (d.erro) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-stone-100 p-6 text-center">
        <p className="text-sm text-red-700">{d.erro}</p>
        <button onClick={d.recarregar} className="min-h-[44px] rounded-lg bg-orange-600 px-4 font-medium text-white">
          Tentar de novo
        </button>
      </main>
    );
  }

  const naoLidas = d.conversas.filter((c) => c.nao_lida).length;

  return (
    <div className="flex h-dvh bg-stone-100 text-stone-900">
      <MenuLateral aba={aba} onMudar={setAba} naoLidas={naoLidas} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 bg-stone-900 px-4 py-2 text-white lg:hidden">
          <div>
            <p className="text-sm font-semibold leading-tight">Central de atendimento</p>
            <p className="text-[11px] text-stone-400">Atendimento omnichannel</p>
          </div>
        </header>

        {d.falha && (
          <button onClick={() => d.setFalha("")} className="bg-red-600 px-4 py-2 text-left text-sm text-white">
            {d.falha} (toque para fechar)
          </button>
        )}

        <main className="min-h-0 flex-1 overflow-y-auto">
          {aba === "caixa" && <div className="h-full"><Caixa d={d} selecionado={selecionado} setSelecionado={setSelecionado} /></div>}
          {aba === "painel" && <Painel d={d} />}
          {aba === "roteiro" && <Roteiro />}
          {aba === "ajustes" && <Ajustes d={d} />}
        </main>

        <Abas aba={aba} onMudar={setAba} naoLidas={naoLidas} />
      </div>
    </div>
  );
}
