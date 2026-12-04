import { useState } from "react";
import type { ReactNode } from "react";
import { btn } from "./ui";

export default function Confirmar({
  rotulo,
  pergunta = "Tem certeza?",
  onConfirm,
  perigo,
}: {
  rotulo: ReactNode;
  pergunta?: string;
  onConfirm: () => void | Promise<void>;
  perigo?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  if (!aberto) {
    return (
      <button
        className={`${btn} border ${perigo ? "border-red-200 text-red-700 hover:bg-red-50" : "border-stone-300 text-stone-800 hover:bg-stone-100"} bg-white`}
        onClick={() => setAberto(true)}
      >
        {rotulo}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-medium text-stone-700">{pergunta}</span>
      <button
        className={`${btn} ${perigo ? "bg-red-600 text-white" : "bg-emerald-700 text-white"}`}
        onClick={async () => {
          setAberto(false);
          await onConfirm();
        }}
      >
        Sim
      </button>
      <button className={`${btn} border border-stone-300 bg-white`} onClick={() => setAberto(false)}>
        Não
      </button>
    </div>
  );
}
