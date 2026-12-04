import { MessageCircle } from "lucide-react";
import type { Contato, Empresa, Status } from "../lib/tipos";
import { STATUS_ROTULO } from "../lib/tipos";
import { brData, hojeISO, linkWhats } from "../lib/util";
import { campo, btnSec } from "./ui";

const ORDEM: Status[] = ["a_mandar", "enviado", "respondeu", "reuniao", "fechou", "sem_interesse"];

export default function CartaoFunil({
  c,
  e,
  salvar,
}: {
  c: Contato;
  e: Empresa;
  salvar: (id: string, campos: Record<string, string>) => void;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-stone-900">{e.nome}</p>
          <p className="text-sm text-stone-500">
            {e.categoria}
            {c.enviado_em && ` · enviado em ${brData(c.enviado_em.slice(0, 10))}`}
          </p>
          {c.follow_up_em && c.status === "enviado" && (
            <p className={`text-sm ${c.follow_up_em <= hojeISO() ? "font-semibold text-amber-700" : "text-stone-500"}`}>
              Follow-up: {brData(c.follow_up_em)}
            </p>
          )}
        </div>
        {e.telefone && (
          <a className={btnSec} href={linkWhats(e.telefone, "")} target="_blank" rel="noreferrer" aria-label="Abrir WhatsApp">
            <MessageCircle className="h-4 w-4" />
          </a>
        )}
      </div>
      <select
        className={campo}
        value={c.status}
        onChange={(ev) => {
          const s = ev.target.value as Status;
          salvar(c.id, { status: s, ...(s === "respondeu" ? { respondeu_em: hojeISO() } : {}), ...(s !== "enviado" ? { follow_up_em: "" } : {}) });
        }}
      >
        {ORDEM.map((s) => (
          <option key={s} value={s}>
            {STATUS_ROTULO[s]}
          </option>
        ))}
      </select>
      <textarea
        defaultValue={c.anotacao ?? ""}
        placeholder="Anotação (o que combinou, objeção, próximo passo)"
        rows={2}
        onBlur={(ev) => ev.target.value !== (c.anotacao ?? "") && salvar(c.id, { anotacao: ev.target.value })}
        className="w-full rounded-xl border border-stone-300 p-3 text-sm focus:border-emerald-600 focus:outline-none"
      />
    </div>
  );
}
