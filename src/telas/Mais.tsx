import { useState } from "react";
import type { Dados } from "../lib/dados";
import Ofertas from "./Ofertas";
import Ajustes from "./Ajustes";
import Ajuda from "./Ajuda";

const PARTES = [
  { id: "ofertas", nome: "Ofertas" },
  { id: "ajustes", nome: "Ajustes" },
  { id: "ajuda", nome: "Ajuda" },
];

export default function Mais({ d }: { d: Dados }) {
  const [p, setP] = useState("ofertas");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-stone-200 p-1 lg:max-w-md">
        {PARTES.map((x) => (
          <button
            key={x.id}
            onClick={() => setP(x.id)}
            className={`min-h-[44px] rounded-lg text-sm font-semibold ${p === x.id ? "bg-white text-emerald-800 shadow-sm" : "text-stone-600"}`}
          >
            {x.nome}
          </button>
        ))}
      </div>
      {p === "ofertas" && <Ofertas d={d} />}
      {p === "ajustes" && <Ajustes d={d} />}
      {p === "ajuda" && <Ajuda />}
    </div>
  );
}
