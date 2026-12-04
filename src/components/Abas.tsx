import { BarChart3, BookOpen, Inbox, Settings } from "lucide-react";

export type Aba = "caixa" | "painel" | "roteiro" | "ajustes";

export const ITENS: { id: Aba; nome: string; Icone: typeof Inbox }[] = [
  { id: "caixa", nome: "Caixa", Icone: Inbox },
  { id: "painel", nome: "Painel", Icone: BarChart3 },
  { id: "roteiro", nome: "Roteiro", Icone: BookOpen },
  { id: "ajustes", nome: "Ajustes", Icone: Settings },
];

export function Abas({ aba, onMudar, naoLidas }: { aba: Aba; onMudar: (a: Aba) => void; naoLidas: number }) {
  return (
    <nav className="relative z-20 flex shrink-0 pb-[env(safe-area-inset-bottom)] border-t border-stone-200 bg-white lg:hidden">
      {ITENS.map(({ id, nome, Icone }) => {
        const ativo = aba === id;
        return (
          <button
            key={id}
            onClick={() => onMudar(id)}
            className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
              ativo ? "text-orange-600" : "text-stone-500"
            }`}
          >
            <Icone className="h-5 w-5" />
            {nome}
            {id === "caixa" && naoLidas > 0 && (
              <span className="absolute right-[28%] top-1.5 rounded-full bg-orange-600 px-1.5 text-[10px] text-white">
                {naoLidas}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
