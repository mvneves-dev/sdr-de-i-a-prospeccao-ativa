import type { ReactNode } from "react";

export default function CartaoMensagem({
  titulo,
  sub,
  etiqueta,
  valor,
  onChange,
  children,
}: {
  titulo: string;
  sub?: string;
  etiqueta?: string;
  valor: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div>
        <p className="font-semibold text-stone-900">{titulo}</p>
        {sub && <p className="text-sm text-stone-500">{sub}</p>}
        {etiqueta && (
          <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
            Sugestão: {etiqueta}
          </span>
        )}
      </div>
      <textarea
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-sm leading-relaxed text-stone-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
      />
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
