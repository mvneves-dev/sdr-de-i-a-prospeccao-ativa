import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { Dados } from "../lib/dados";
import type { Status } from "../lib/tipos";
import { STATUS_ROTULO } from "../lib/tipos";
import { colContatos } from "../lib/colecoes";
import { Aviso, Vazio } from "../components/ui";
import CartaoFunil from "../components/CartaoFunil";

const ORDEM: Status[] = ["a_mandar", "enviado", "respondeu", "reuniao", "fechou", "sem_interesse"];

export default function Funil({ d }: { d: Dados }) {
  const [filtro, setFiltro] = useState<Status>("enviado");
  const [erro, setErro] = useState("");
  const emp = new Map(d.empresas.map((e) => [e.id, e]));
  const conta = (s: Status) => d.contatos.filter((c) => c.status === s).length;
  const dados = ORDEM.map((s) => ({ nome: STATUS_ROTULO[s], qtd: conta(s) }));
  const lista = d.contatos.filter((c) => c.status === filtro && emp.has(c.empresa_id));

  async function salvar(id: string, campos: Record<string, string>) {
    setErro("");
    try {
      await colContatos.atualizar(id, campos);
      await d.recarregar();
    } catch {
      setErro("Não consegui salvar. Tente de novo.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200 bg-white p-3">
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={dados}>
            <XAxis dataKey="nome" tick={{ fontSize: 10 }} interval={0} />
            <YAxis allowDecimals={false} width={24} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="qtd" fill="#047857" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {erro && <Aviso alerta>{erro}</Aviso>}

      <div className="space-y-4 lg:hidden">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {ORDEM.map((s) => (
            <button
              key={s}
              onClick={() => setFiltro(s)}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium ${
                filtro === s ? "border-emerald-700 bg-emerald-700 text-white" : "border-stone-300 bg-white text-stone-700"
              }`}
            >
              {STATUS_ROTULO[s]} ({conta(s)})
            </button>
          ))}
        </div>
        {lista.length === 0 && <Vazio titulo="Ninguém aqui ainda" texto="Quando você mudar o status de alguém, ele aparece nesta etapa." />}
        {lista.map((c) => (
          <CartaoFunil key={c.id + c.atualizado_em} c={c} e={emp.get(c.empresa_id)!} salvar={salvar} />
        ))}
      </div>

      <div className="hidden items-start gap-4 overflow-x-auto pb-2 lg:flex">
        {ORDEM.map((s) => {
          const col = d.contatos.filter((c) => c.status === s && emp.has(c.empresa_id));
          return (
            <div key={s} className="w-72 shrink-0 space-y-3 rounded-2xl bg-stone-200/60 p-3">
              <p className="px-1 text-sm font-semibold text-stone-700">
                {STATUS_ROTULO[s]} ({conta(s)})
              </p>
              {col.length === 0 && <p className="px-1 py-4 text-center text-sm text-stone-500">Ninguém aqui ainda</p>}
              {col.map((c) => (
                <CartaoFunil key={c.id + c.atualizado_em} c={c} e={emp.get(c.empresa_id)!} salvar={salvar} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
