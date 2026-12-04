import { ITENS, type Aba } from "./Abas";

export function MenuLateral({ aba, onMudar, naoLidas }: { aba: Aba; onMudar: (a: Aba) => void; naoLidas: number }) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-stone-900 text-white lg:flex">
      <div className="border-b border-stone-800 px-5 py-5">
        <p className="text-base font-semibold leading-tight">Central de atendimento</p>
        <p className="text-xs text-stone-400">Atendimento omnichannel</p>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {ITENS.map(({ id, nome, Icone }) => {
          const ativo = aba === id;
          return (
            <button
              key={id}
              onClick={() => onMudar(id)}
              className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium ${
                ativo ? "bg-orange-600 text-white" : "text-stone-300 hover:bg-stone-800"
              }`}
            >
              <Icone className="h-5 w-5" />
              <span className="flex-1 text-left">{nome}</span>
              {id === "caixa" && naoLidas > 0 && (
                <span className={`rounded-full px-2 text-xs ${ativo ? "bg-white text-orange-700" : "bg-orange-600 text-white"}`}>
                  {naoLidas}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
