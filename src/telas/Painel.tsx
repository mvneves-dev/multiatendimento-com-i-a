import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Dados } from "../lib/dados";
import { CANAIS, RESPONSAVEIS, type Canal, type Responsavel } from "../lib/tipos";

function Numero({ titulo, valor, destaque }: { titulo: string; valor: number; destaque?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${destaque ? "bg-orange-600 text-white" : "bg-white"}`}>
      <p className="text-3xl font-bold">{valor}</p>
      <p className={`text-xs ${destaque ? "text-orange-100" : "text-stone-500"}`}>{titulo}</p>
    </div>
  );
}

export function Painel({ d }: { d: Dados }) {
  const c = d.conversas;
  const porCanal = (Object.keys(CANAIS) as Canal[]).map((k) => ({ nome: CANAIS[k], total: c.filter((x) => x.canal === k).length }));
  const porResp = (Object.keys(RESPONSAVEIS) as Responsavel[]).map((k) => ({
    nome: RESPONSAVEIS[k],
    total: c.filter((x) => x.responsavel === k && x.status !== "resolvida").length,
  }));

  if (c.length === 0) {
    return <p className="p-8 text-center text-sm text-stone-500">O painel aparece quando houver conversas registradas.</p>;
  }

  const grafico = (titulo: string, dados: { nome: string; total: number }[]) => (
    <div className="rounded-xl bg-white p-4 lg:p-5">
      <h3 className="mb-2 text-sm font-semibold">{titulo}</h3>
      <div className="h-48 lg:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="nome" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={24} />
            <Tooltip />
            <Bar dataKey="total" name="Conversas" fill="#ea580c" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-3 p-4 pb-24 lg:max-w-6xl lg:space-y-4 lg:p-8 lg:pb-8">
      <h2 className="text-lg font-semibold">Painel do atendimento</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Numero titulo="Sem resposta (não lidas)" valor={c.filter((x) => x.nao_lida).length} destaque />
        <Numero titulo="Abertas" valor={c.filter((x) => x.status === "aberta").length} />
        <Numero titulo="Pendentes" valor={c.filter((x) => x.status === "pendente").length} />
        <Numero titulo="Resolvidas" valor={c.filter((x) => x.status === "resolvida").length} />
      </div>
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {grafico("Conversas por canal", porCanal)}
        {grafico("Em andamento por responsável", porResp)}
      </div>
    </div>
  );
}
